const chave = 'palacio.afresco.v1'
export function novo(){
  return {ato:'sala',retomar:'',vista:'corte',sal:0,sais:[],girou:false,aprendeu:false,dividida:false,cicloMolhou:false, vistos:[0,0,0], zona:0, luz:0, notas:['',''], hipotese:'', confianca:'', previsao:'', volume:20, sentido:-1, ritmo:1, menor:20, voltou:false, evidencias:[], leitura:'', limite:'', reduzido:matchMedia('(prefers-reduced-motion: reduce)').matches}
}
// Preserva o caderno anterior e descarta somente campos inválidos.
export function recuperar(dados){
  const p=novo()
  if(!dados || typeof dados!=='object')return p
  for(const k of ['girou','aprendeu','dividida','reduzido','voltou','cicloMolhou'])if(typeof dados[k]==='boolean')p[k]=dados[k]
  if(typeof dados.hipotese==='string')p.hipotese=dados.hipotese.slice(0,300)
  for(let i=0;i<3;i++){
    if([0,1,2,3].includes(dados.vistos?.[i]))p.vistos[i]=dados.vistos[i]
    if(i<2 && typeof dados.notas?.[i]==='string')p.notas[i]=dados.notas[i].slice(0,1200)
  }
  for(const [k,opcoes] of Object.entries({
    sentido:[-1,1],ritmo:[0,1,2],luz:[0,1],zona:[0,1,2],confianca:['Baixa','Média','Alta'],
    previsao:['0','1','2'],leitura:['0','1','2'],limite:['0','1','2'],vista:['face','corte','ions'],sal:[0,1,2,3]
  }))if(opcoes.includes(dados[k]))p[k]=dados[k]
  // Cadernos anteriores guardavam a vista como um campo booleano.
  if(dados.face===true&&!dados.vista)p.vista='face'
  if(Array.isArray(dados.sais))p.sais=[1,2,3].filter(i=>dados.sais.includes(i))
  for(const k of ['volume','menor']){
    const n=dados[k]
    if(Number.isFinite(n))p[k]=Math.round(Math.min(20,Math.max(0,n))*10)/10
  }
  if(!p.sal)p.menor=Math.min(p.volume,p.menor)
  if(Array.isArray(dados.evidencias))p.evidencias=[0,1,2,3,4].filter(i=>dados.evidencias.includes(i))
  function etapa(a){
    if(['fim','rever'].includes(a)){
      if(p.leitura && p.limite && p.evidencias.length)return a
      a='sintese'
    }
    if(a==='sintese')return p.menor<10?'sintese':'lab'
    return ['olhar','lab','sala'].includes(a)?a:'sala'
  }
  p.ato=etapa(dados.ato)
  if(dados.retomar && etapa(dados.retomar)!=='sala')p.retomar=etapa(dados.retomar)
  return p
}
export function carregar(){
  try {return recuperar(JSON.parse(localStorage.getItem(chave)))} catch {return novo()}
}
export function salvar(p){
  try {localStorage.setItem(chave, JSON.stringify(p))}
  catch {document.querySelector('#aviso').textContent='O navegador bloqueou o salvamento local. Exporte a ficha antes de sair.'}
}
