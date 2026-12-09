import { pontoDecoracao, posicaoBalcao, ocupacaoMercado } from './layout_mercado.js';

const primarias = {
  caixa:[[-2.46,-2.23,0],[2.92,-.24,0],[-2.44,-4.55,0],[2.18,2.24,Math.PI],[-4.88,-2.66,Math.PI/2]],
  prateleira:[[-5.50,-.28,Math.PI/2],[-3.46,3.12,Math.PI],[-5.50,-3.54,Math.PI/2],[-.10,-4.82,0],[-2.38,-4.88,0]],
};
const nenhum = [];

function area(p, w,d) {
  const cantos = [-1,1].flatMap(x=>[-1,1].map(z=>pontoDecoracao(p,x*w/2,z*d/2)));
  const xs=cantos.map(c=>c[0]), zs=cantos.map(c=>c[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
}
const perto = (x,z,esp=.4)=>[x-esp,x+esp,z-esp,z+esp];
const sobrepoe=([x0,x1,z0,z1],[x2,x3,z2,z3],m=.08)=>x0<x3+m&&x1>x2-m&&z0<z3+m&&z1>z2-m;
const contido=([a,b,c,d],fundo)=>a>=-5.84&&b<=5.86&&c>=fundo+.18&&d<=4.46;

export function planejarEquipamentosLoja(s,obstaculosBase=ocupacaoMercado(s)) {
  const caixas=[],prateleiras=[],colisoes=[],reservas=[],deposito=[];
  const fundo=[-5.5,-9.7,-13.9][s.ampliacaoMercado]??-5.5;
  const bloqueado=[...obstaculosBase,[-1.2,1.2,3.45,4.74]];
  if (s.ampliacaoMercado) for (const z of [-5.5,-9.7].slice(0,s.ampliacaoMercado)) bloqueado.push([-1.37,1.37,z-.76,z+.80]);
  const principal=posicaoBalcao(s);
  if (!principal.guardado) {
    for (const z of [-1.03,1.22]) bloqueado.push(perto(...pontoDecoracao(principal,0,z),.33));
  }
  const alternativas=[];
  for (let z=-4.79;z>fundo+.45;z-=.87) for (const x of [-4.68,-3.38,2.08,3.43,4.86]) for (const rot of [0,Math.PI,Math.PI/2,-Math.PI/2]) alternativas.push([x,z,rot]);
  for (const z of [-3.06,-1.28,.56,2.13,3.29]) for (const x of [-4.72,-2.79,.28,2.86,4.8]) for (const rot of [0,Math.PI,Math.PI/2,-Math.PI/2]) alternativas.push([x,z,rot]);
  function inserir(tipo,i) {
    const caixa=tipo==='caixa';
    const id=caixa?'caixa-extra-'+(i+1):'prateleira-extra-'+(i+1);
    for (const [x,z,angulo] of [...primarias[tipo].slice(i),...primarias[tipo].slice(0,i),...alternativas]) {
      const posto={id,x,z,angulo,distanciaCliente:caixa?1.035:.87,distanciaOperador:-.95};
      const objeto=area(posto,caixa?1.43:1.68,caixa?.80:.61);
      const a=perto(...pontoDecoracao(posto,0,posto.distanciaCliente),.29);
      const b=caixa?perto(...pontoDecoracao(posto,0,posto.distanciaOperador),.30):null;
      if (![objeto,a,...(b?[b]:nenhum)].every(q=>contido(q,fundo)&&!bloqueado.some(r=>sobrepoe(q,r)))) continue;
      bloqueado.push(objeto,a); if (b) bloqueado.push(b);
      colisoes.push(objeto); reservas.push(objeto,a); if(b) reservas.push(b);
      (caixa?caixas:prateleiras).push(posto);
      return;
    }
    deposito.push({id,tipo});
  }
  for (let i=0;i<Math.min(2,s.progressaoLoja?.caixas??0);i++) inserir('caixa',i);
  for (let i=0;i<Math.min(3,s.progressaoLoja?.prateleiras??0);i++) inserir('prateleira',i);
  return {caixas,prateleiras,colisoes,reservas,deposito};
}

