/** Compare somente as propriedades que alteram texto, botões ou acessibilidade do HUD. */
export function mudouHudVisita(anterior,valores) {
  return !anterior||anterior.length!==valores.length||valores.some((v,i)=>v!==anterior[i]);
}
export function textoHud(alvo,valor) {
  if(!alvo||alvo.textContent===valor)return false;
  alvo.textContent=valor;
  return true;
}
