// Identificadores e ilustração provisória das miniaturas. Os modelos 3D estão em modelos_miniaturas_gestao.js.
export const idFuncionarioMiniatura=(p,setor)=>'funcionario:'+setor+':'+(Number(p.semente)>>>0);
export const idFarmaciaMiniatura=(tipo,id)=>'farmacia:'+tipo+':'+id;
export const eMiniaturaEspecial=id=>/^(?:farmacia|funcionario):/.test(id);
const estilo={funcionario:[0x62786d,'<circle cx="36" cy="18" r="8"/><path d="M21 47v-9q0-12 15-12t15 12v9z"/>'],
  farmacia:[0x557970,'<path d="M14 44h44v4H14zm4-23h36v23H18zM25 9h22v13H25z"/><path d="M36 25v14M29 32h14" fill="none" stroke="#dbe8dd" stroke-width="3"/>']};
export function fallbackMiniaturaEspecial(id){
  const [c,arte]=estilo[id.split(':')[0]]??estilo.farmacia;
  const cor='#'+c.toString(16);
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 56"><g fill="'+cor+'" opacity=".66">'+arte+'</g></svg>');
}
