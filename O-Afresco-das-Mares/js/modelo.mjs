export const solubilidade = 0.10
export function equilibrio(volume, massaTotal = 1) {
  const dissolvido = Math.min(massaTotal, solubilidade * volume)
  return {
    volume, massaTotal, dissolvido, cristalizado: massaTotal - dissolvido,
    concentracao: volume === 0 ? null : dissolvido / volume,
    saturado: volume > 0 && massaTotal >= solubilidade * volume
  }
}

// Internamente, ticks inteiros de 0,1 mL evitam deriva na fronteira de saturação.
export function avancar(volume, sentido, ticks = 1) {
  return Math.min(200, Math.max(0, Math.round(10 * volume) + sentido * ticks)) / 10
}
export const numero = (n, casas = 2) => n.toFixed(casas).replace('.', ',')

// O mínimo do caderno inclui ensaios anteriores. Compare volumes consecutivos
// no ensaio atual para não confundir reiniciar com adicionar água.
export function ajustarAgua(p, volume) {
  const antes=p.volume
  if(volume===antes)return
  p.sentido=volume>antes?1:-1
  if(volume>antes && antes<10)p.voltou=p.cicloMolhou=true
  if(volume<10 && volume<antes)p.cicloMolhou=false
  p.volume=volume
  p.menor=Math.min(p.menor,volume)
}
export function reiniciar(p){
  p.volume=20
  p.sentido=-1
  p.cicloMolhou=false
}

// Cada acionamento avança só até o próximo ponto de interesse.
export function proximaParada({volume,sentido}){
  if(volume===0)return 10
  if(sentido===1&&volume<20)return volume<10?10:20
  return volume>10?10:volume>5?5:0
}
