// Que tipo de afirmação cada evidência autoriza? Regras explícitas, sem palavra-chave
// nem correção automática de texto. A entrada é o que o visitante realmente recolheu.

/**
 * evidencias: {
 *   relato: boolean,            // alguém descreveu a sensação
 *   antes: {metal, madeira},    // leituras feitas ANTES de qualquer toque, no caso base
 *   energia: {metal, madeira},  // duração do toque observado com a lente, no caso base
 * }
 */
export function autoriza(ev) {
  const antes = ev.antes ?? {};
  const energia = ev.energia ?? {};
  const sensacao = !!ev.relato;
  const mesmaTemperatura = antes.metal != null && antes.madeira != null && antes.metal === antes.madeira;
  const transferencia = energia.metal != null && energia.metal === energia.madeira;
  return { sensacao, mesmaTemperatura, transferencia, explicacao: sensacao && mesmaTemperatura && transferencia };
}

export const VEREDITOS = [
  { id: "explica", texto: "As duas estavam à mesma temperatura. A sensação diferente vem da troca de energia no contato." },
  { id: "fria", texto: "A colher de metal estava a uma temperatura mais baixa." },
  { id: "imaginou", texto: "Nair imaginou a diferença: se o termômetro marca igual, não há o que sentir." },
  { id: "suspenso", texto: "Com o que há na mesa, ainda não dá para fechar o caso." },
];

export function faltas(a) {
  const f = [];
  if (!a.sensacao) f.push("um relato da sensação");
  if (!a.mesmaTemperatura) f.push("a temperatura das duas colheres antes de qualquer toque");
  if (!a.transferencia) f.push("a troca de energia observada nas duas colheres, com a mesma duração de toque");
  return f;
}

export function julgar(id, ev) {
  const a = autoriza(ev);
  const f = faltas(a);
  const falta = f.length ? `Falta: ${f.join("; ")}.` : "";
  switch (id) {
    case "explica":
      if (a.explicacao) return { status: "sustentado", texto: "As três peças estão na mesa: o relato, as temperaturas iniciais e a troca de energia no contato. O veredito vale para as condições desta cena." };
      return { status: "suspenso", texto: `Pode ser um bom veredito, mas as evidências recolhidas ainda não o sustentam. ${falta}` };
    case "fria":
      if (a.mesmaTemperatura) return { status: "contrariado", texto: "As leituras feitas antes do toque deram o mesmo valor. Para manter este veredito, seria preciso mostrar que essas leituras falharam." };
      return { status: "suspenso", texto: "O relato mostra que a sensação foi diferente. Ele não mede temperatura. Falta comparar as duas colheres antes de qualquer toque." };
    case "imaginou":
      if (a.transferencia) return { status: "contrariado", texto: "No modelo, a pele perde energia mais depressa para o metal. Há uma diferença física no contato capaz de acompanhar o relato. O termômetro na colher não mede essa diferença." };
      return { status: "suspenso", texto: "O termômetro informa a temperatura da colher, não o que a mão sentiu. Nenhuma evidência recolhida permite descartar o relato." };
    case "suspenso":
      if (a.explicacao) return { status: "possivel", texto: "Você pode manter a dúvida, mas já reuniu relato, temperaturas iniciais e troca de energia. Diga o que ainda faltaria para você." };
      return { status: "sustentado", texto: `Suspender é coerente com o que há na mesa. ${falta}` };
    default:
      throw new Error(`Veredito desconhecido: ${id}`);
  }
}
