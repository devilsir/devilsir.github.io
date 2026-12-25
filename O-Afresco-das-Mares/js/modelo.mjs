export const solubilidade = 0.10
export function equilibrio(volume, massaTotal = 1, s = solubilidade) {
  const dissolvido = Math.min(massaTotal, s * volume)
  return {
    volume, massaTotal, dissolvido, cristalizado: massaTotal - dissolvido,
    concentracao: volume === 0 ? null : dissolvido / volume,
    saturado: volume > 0 && massaTotal >= s * volume
  }
}
// Menor volume, em décimos de mL, que ainda dissolve 1 g inteiro.
export const limiteDe = (s) => Math.ceil(10 / s - 1e-9) / 10

// Internamente, ticks inteiros de 0,1 mL evitam deriva na fronteira de saturação.
export function avancar(volume, sentido, ticks = 1) {
  return Math.min(200, Math.max(0, Math.round(10 * volume) + sentido * ticks)) / 10
}
export const numero = (n, casas = 2) => n.toFixed(casas).replace('.', ',')

// O mínimo do caderno inclui ensaios anteriores. Compare volumes consecutivos
// no ensaio atual para não confundir reiniciar com adicionar água.
// Só o sal-modelo alimenta o caderno. Os sais reais são uma comparação à parte.
export function ajustarAgua(p, volume, limite = 10) {
  const antes=p.volume
  if(volume===antes)return
  p.sentido=volume>antes?1:-1
  if(volume>antes && antes<limite){p.cicloMolhou=true;if(!p.sal)p.voltou=true}
  if(volume<limite && volume<antes)p.cicloMolhou=false
  p.volume=volume
  if(!p.sal)p.menor=Math.min(p.menor,volume)
}
export function reiniciar(p){
  p.volume=20
  p.sentido=-1
  p.cicloMolhou=false
}

// Cada acionamento avança só até o próximo ponto de interesse.
export function proximaParada({volume,sentido},limite=10){
  const meta=Math.min(20,limite)
  if(volume===0)return meta
  if(sentido===1&&volume<20)return volume<meta?meta:20
  const paradas=limite===10?[10,5,0]:limite<20?[limite,0]:[0]
  return paradas.find(v=>v<volume)??0
}