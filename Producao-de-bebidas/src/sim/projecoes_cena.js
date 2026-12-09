/** Snapshot de escalares: compara alterações in-place sem serializar toda a partida. */
export function mudouProjecao(antes,depois) {
  return !antes||antes.length!==depois.length||depois.some((v,i)=>v!==antes[i]);
}
export function projetarOrganizacao(organizacao,setores,serial) {
  for(const id in organizacao) {
    if(!setores.some(s=>id.startsWith(s+':')))continue;
    const p=organizacao[id];
    if(p)serial.push(id,p.x,p.z,p.giro,p.guardado);
  }
  return serial;
}
