import { estadoResiduosSetor, recolherResiduoChao } from '../sim/residuos_setores.js';
import { estadoHigieneSetor, higienizarSetoresLegado } from '../sim/higiene_setores.js';

export const RAIO_ROBO=.295;
export function segmentoRoboLivre(a,b,livre){
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.034));
  for(let i=0;i<=n;i++)if(!livre(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
  return true;
}
/** Divide a superfície transitável em faixas. O percurso não corta de uma faixa a outra se o trecho estiver obstruído. */
export function planejarRotaRobo({limites,base,livre,passo=.54}){
  const [x0,x1,z0,z1]=limites,centroX=(x0+x1)/2,centroZ=(z0+z1)/2;
  const nl=Math.floor((x1-x0)/(2*passo)),nc=Math.floor((z1-z0)/(2*passo));
  // Incluir as faixas externas para recolher nas bordas das paredes, não só no centro.
  const eixo=(a,b,centro,tam)=>[a,...Array.from({length:2*tam+1},(_,i)=>centro+(i-tam)*passo).filter(v=>v>a+.16&&v<b-.16),b];
  const xs=eixo(x0,x1,centroX,nl),zs=eixo(z0,z1,centroZ,nc),n=xs.length,larg=zs.length;
  const grid=zs.flatMap((z)=>xs.map(x=>[x,z]));
  const adm=grid.map(p=>livre(...p));
  const entrada=grid.map((p,i)=>({p,i,d:Math.hypot(p[0]-base[0],p[1]-base[1])}))
    .filter(({i,d})=>adm[i]&&d<2.0).sort((a,b)=>a.d-b.d)
    .find(({p})=>segmentoRoboLivre(base,p,livre));
  if(!entrada)return {trajeto:[base],livres:adm.filter(Boolean).length,cobertos:0};
  const visitados=new Set(),rota=[base],pilha=[];
  const ir=(i)=>{visitados.add(i);pilha.push(i);rota.push(grid[i]);};
  ir(entrada.i);
  while(pilha.length){
    const i=pilha.at(-1),c=i%n,l=Math.floor(i/n);
    const dx=l%2?[-1,1]:[1,-1];
    const viz=[...(dx.map(d=>c+d>=0&&c+d<n?i+d:-1)),l+1<larg?i+n:-1,l>0?i-n:-1];
    for(const dz of [1,-1])for(const d of dx)
      if(l+dz>=0&&l+dz<larg&&c+d>=0&&c+d<n)viz.push(i+dz*n+d);
    const j=viz.find(j=>j>=0&&adm[j]&&!visitados.has(j)&&segmentoRoboLivre(grid[i],grid[j],livre));
    if(j!=null)ir(j);
    else {pilha.pop();if(pilha.length)rota.push(grid[pilha.at(-1)]);}
  }
  rota.push(base);
  const trajeto=[];
  for(const p of rota){
    const u=trajeto.at(-1),v=trajeto.at(-2);
    if(u&&Math.hypot(p[0]-u[0],p[1]-u[1])<.012)continue;
    if(u&&v){
      const dx=u[0]-v[0],dz=u[1]-v[1],ax=p[0]-u[0],az=p[1]-u[1];
      if(Math.abs(dx*az-dz*ax)<.00001&&dx*ax+dz*az>0)trajeto.pop();
    }
    trajeto.push(p);
  }
  return {trajeto,livres:adm.filter(Boolean).length,cobertos:visitados.size};
}

const leves=new Set(['papel','guardanapo','casca']);
/** Efeito do jogo, independente de FPS/efeitos. A equipe continua responsável por superfícies, itens grandes e lixeiras. */
export function criarServicoRobo(s,setor,{ativo=()=>true}={}){
  let cache=[],tCenso=-Infinity,dia,metros=0,uso=0,ultimaLimpeza=-Infinity;
  return (x,z,{t,distancia}={})=>{
    if(!s||!ativo()||!Number.isFinite(t)||!(distancia>0))return;
    if(s.dia!==dia){dia=s.dia;uso=0;metros=0;ultimaLimpeza=-Infinity;tCenso=-Infinity;}
    if(t-tCenso>.82||t<tCenso){
      tCenso=t;
      cache=estadoResiduosSetor(s,setor).chao.filter(i=>leves.has(i.tipo)&&Number.isFinite(i.x)&&Number.isFinite(i.z));
    }
    for(let i=cache.length-1;i>=0;i--){
      const o=cache[i];
      if((o.x-x)**2+(o.z-z)**2>.30**2)continue;
      recolherResiduoChao(s,setor,o.id);
      cache.splice(i,1);
    }
    metros+=distancia;
    if(metros>18&&uso<3&&t-ultimaLimpeza>=14){
      metros=0;ultimaLimpeza=t;
      const higiene=estadoHigieneSetor(s,setor);
      const ganho=Math.min(.45,3-uso);
      if(!higiene.limpando&&higiene.sujeira>.19&&higienizarSetoresLegado(s,ganho,81,setor))uso+=ganho;
    }
  };
}
