// Navegação da piscina: passo seco no degrau, zona aquática abaixo da borda.
export const NIVEL_PISCINA = -.223;
const MARGEM = .24;
export function criarPercursoPiscina([x0,x1,z0,z1]) {
  const escada = (x0+x1)/2-.93;
  const dentro = (x,z) => x >= x0+MARGEM && x <= x1-MARGEM && z >= z0+.18 && z <= z1-MARGEM;
  const rampa = (x,z) => Math.abs(x-escada)<=.36 && z>=z0-.45 && z<=z0+1.13;
  const naEscada = (x,z) => rampa(x,z) && z<z0+.91;
  return {
    podeCruzar(x,z,ox,oz) {
      if (dentro(x,z)) return dentro(ox,oz) || rampa(x,z) && rampa(ox,oz);
      if (dentro(ox,oz)) return rampa(x,z) && rampa(ox,oz);
      // Mantenha o personagem fora da pedra da borda em todos os lados exceto a escada.
      if (x>=x0-.15 && x<=x1+.15 && z>=z0-.15 && z<=z1+.15) return rampa(x,z);
      return true;
    },
    estado(x,z) {
      if (naEscada(x,z) && z>z0-.02) {
        const fundo = -.49*Math.min(1,Math.max(0,(z-z0+.02)/.93));
        return {piso:fundo,nado:false};
      }
      return dentro(x,z)?{piso:NIVEL_PISCINA,nado:true}:null;
    },
  };
}
export function poseNado(tempo,forca,mergulho,pose) {
  const ciclo=tempo*(mergulho?5.9:4.5);
  for (const [sufixo,onda,lado] of [['e',Math.sin(ciclo),-1],['d',Math.sin(ciclo+Math.PI),1]]) {
    pose[sufixo+'x']=.55+onda*(.12+.81*forca);
    pose[sufixo+'z']=lado*(.31+Math.max(0,onda)*.43*forca);
    pose[sufixo+'e']=.39+Math.max(0,-onda)*.84*forca;
    pose[sufixo+'g']=.06;
  }
  pose.pender=.05*Math.sin(ciclo)*forca;
  return pose;
}
