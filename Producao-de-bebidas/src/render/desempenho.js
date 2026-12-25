export const OPCOES_DESEMPENHO=Object.freeze({
  fps:['automatico','30','45','60','tela'],
  resolucao:['perfil','60','75','90','100','125','150','200'],
  sombras:['perfil','off','leve','detalhe'],
  vidro:['perfil','leve','cheio'],
  efeitos:['perfil','baixo','normal','alto'],
  reflexos:['perfil','off','on'],
  adaptavel:['off','on'],
  decoracoesSazonais:['on','off'],
});
const CHAVE='dtc.desempenho.v1';
// Heurística conservadora: viewport estreito não transforma desktop em celular.
// Valores ausentes (por privacidade do navegador) não implicam dispositivo lento.
export function qualidadeInicial(salva,{nav=globalThis.navigator,match=globalThis.matchMedia?.bind(globalThis)}={}) {
  if(['baixa','media','alta'].includes(salva))return salva;
  const ua=nav?.userAgent??'', toque=Number(nav?.maxTouchPoints)||0;
  const movel=nav?.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(ua)
    ||(toque>1&&/Macintosh/.test(ua)&&!!match?.('(pointer: coarse)').matches);
  const memoria=Number(nav?.deviceMemory), nucleos=Number(nav?.hardwareConcurrency);
  const chrome=ua.match(/(?:Chrome|Chromium|CriOS|Edg|EdgA)\/(\d+)/);
  const firefox=ua.match(/(?:Firefox|FxiOS)\/(\d+)/);
  const safari=ua.includes('Safari/')&&ua.match(/Version\/(\d+)(?:\.(\d+))?/);
  // Estes limites são a política visual do jogo, não uma matriz de suporte.
  const antigo=chrome ? Number(chrome[1])<110 : firefox ? Number(firefox[1])<116 : safari ? (Number(safari[1])<16||Number(safari[1])===16&&Number(safari[2]??0)<4) : false;
  return movel||antigo||memoria>0&&memoria<=4||nucleos>0&&nucleos<=4 ? 'baixa' : 'media';
}
export function normalizarDesempenho(valor) {
  return Object.fromEntries(Object.entries(OPCOES_DESEMPENHO).map(([k,op])=>[k,op.includes(valor?.[k])?valor[k]:op[0]]));
}
export function lerDesempenho() {
  try{return normalizarDesempenho(JSON.parse(localStorage.getItem(CHAVE)||'null'));}catch{return normalizarDesempenho(null);}
}
export function gravarDesempenho(valor) {
  try{localStorage.setItem(CHAVE,JSON.stringify(normalizarDesempenho(valor)));}catch{/* restrição do navegador */}
}
export function desempenhoEfetivo(perfil,config,{lab=false,jogo=false,orbital=false,pip=false,dpr=1}={}) {
  const baixa=perfil==='baixa',alta=perfil==='alta';
  // Numa estação há poucas peças: a sombra cabe até no perfil baixo. No campus e no laboratório, não.
  const sombras=config.sombras==='perfil'?(baixa?(lab||jogo?'off':'leve'):alta?'detalhe':lab?'off':'leve'):config.sombras;
  const fps=config.fps==='automatico'?(baixa||lab&&orbital&&!pip&&!alta?30:jogo?60:0):config.fps==='tela'?0:Number(config.fps);
  const resolucao=config.resolucao==='perfil'?Math.min(dpr,baixa?.75:alta?2:1):Number(config.resolucao)/100;
  const vidro=config.vidro==='cheio'?1:config.vidro==='leve'?.35:(lab||jogo&&!alta||baixa)?.50:1;
  const efeitos=config.efeitos==='perfil'?(baixa?'baixo':'normal'):config.efeitos;
  return {sombras,fps,resolucao,vidro,efeitos,reflexos:config.reflexos!=='off',adaptavel:config.adaptavel==='on'};
}
export function proximoQuadro(limite,agora,prazo) {
  if(!limite)return {rodar:true,prazo:agora};
  const passo=1000/limite;
  if(agora+.65<prazo)return {rodar:false,prazo};
  // Preserva a fase em telas com 60/120 Hz e não tenta desenhar quadros atrasados.
  return {rodar:true,prazo:prazo+passo*Math.max(1,Math.floor((agora-prazo)/passo)+1)};
}
export function adaptarResolucao(atual,alvo,media,meta) {
  const piso=Math.min(alvo,Math.max(.52,alvo*.60));
  if(media>meta*1.20)return Math.max(piso,Math.round((atual-.085)*100)/100);
  if(media<meta*.89)return Math.min(alvo,Math.round((atual+.04)*100)/100);
  return atual;
}
