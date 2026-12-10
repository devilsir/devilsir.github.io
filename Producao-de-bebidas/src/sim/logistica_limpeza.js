import { SETORES_MAPA, posicaoEntrega } from './mapa_vinicola.js';

const ponto=(x,z)=>Object.freeze([x,z]);
export const PONTOS_CASA_LIMPEZA=Object.freeze({
  porta:ponto(37.5,7.65),entrada:ponto(37.5,8.25),corredor:ponto(37.5,6.33),
  estoque:ponto(35.65,3.95),descarte:ponto(39.53,4.73),lavagem:ponto(37.36,3.47),
});
const P=PONTOS_CASA_LIMPEZA;
const bancada=ponto(37.5,4.81);
export const esperaEquipeLimpeza=i=>[38.57+((i-1)%2)*.70,6.34-Math.floor((i-1)/2)*.82];
const postos={
  loja:[[0,4.35],[.12,3.26],[1.23,2.95]],
  cantina:[[-11,15.77],[-10.85,17.44],[-7.81,17.44]],
  oficina:[[-24.2,16.9],[-24.2,29.9],[-24.2,32.07],[-27.75,32.07]],
  farmacia:[[24.5,-8.6],[24.5,-9.44],[23.8,-9.44]],
  lab:[[15,16.1],[15,18.79],[19.69,18.8]],
  praca:[[25.4,8.06],[25.4,6.32],[24.39,6.32]],
  festas:[[32,15.65],[32,16.58],[28.69,16.58]],
};
// A simulação e os modelos partilham os pontos de acesso para abrir a tampa certa.
const pontos=(xs,z,y)=>Object.freeze(xs.map(x=>Object.freeze({x,y,z,giro:0,frente:[0,1],alcance:.23,abordagem:[x,z+.68]})));
export const HIGIENE_PONTOS_LIXEIRA=Object.freeze({
  loja:pontos([2.53,3.07,3.61],2.70,.021),
  farmacia:Object.freeze([22.88,22.30,21.72].map(x=>Object.freeze({x,y:.022,z:-8.34,giro:Math.PI,frente:[0,-1],alcance:.23,abordagem:[x,-9.02]}))),
  praca:Object.freeze([5.62,6.30,6.98].map(z=>Object.freeze({x:26.46,y:.024,z,giro:-Math.PI/2,frente:[-1,0],alcance:.23,abordagem:[25.71,z]}))),
  festas:Object.freeze([21.95,22.55,23.15].map(z=>Object.freeze({x:34.53,y:.026,z,giro:-Math.PI/2,frente:[-1,0],alcance:.23,abordagem:[33.85,z]}))),
});
const acessoLixeiras={
  loja:[[1.23,3.46]],
  farmacia:[[23.8,-9.44],[23.8,-9.02]],
  praca:[[25.4,6.32]],
  festas:[[32,16.58],[33.85,17.45],[33.85,21.23]],
};
const postosColeta=new Map();
export function rotaLixeiras(setor,lista){
  if(!lista.length)return {duracao:0,trechos:[]};
  const slots=lista.map(v=>v.slot),chave=setor+':'+slots.join(',');
  if(postosColeta.has(chave))return postosColeta.get(chave);
  const entrada=postos[setor].at(-1),acesso=acessoLixeiras[setor],pontos=HIGIENE_PONTOS_LIXEIRA[setor];
  const trechos=[];let duracao=0,anterior=entrada;
  function caminhar(p){
    const rota=montar(p);
    if(!rota.total)return;
    trechos.push({rota,inicio:duracao,fim:duracao+rota.total/1.7});
    duracao+=rota.total/1.7;
  }
  for(const slot of slots){
    const alvo=pontos[slot];
    caminhar(anterior===entrada?[entrada,...acesso,alvo.abordagem]:[anterior,alvo.abordagem]);
    trechos.push({slot,alvo,inicio:duracao,fim:duracao+2.2,recolher:duracao+1.14});
    duracao+=2.2;anterior=alvo.abordagem;
  }
  caminhar([anterior,...acesso.slice().reverse(),entrada]);
  const resultado={duracao,trechos};postosColeta.set(chave,resultado);return resultado;
}
export function passoColetaLixeiras(setor,lista,segundos){
  if(!lista.length)return null;
  const {trechos}=rotaLixeiras(setor,lista);
  const trecho=trechos.find(t=>segundos<t.fim)??trechos.at(-1);
  const progresso=Math.max(0,Math.min(1,(segundos-trecho.inicio)/(trecho.fim-trecho.inicio)));
  if(trecho.rota)return {local:posicaoEntrega(trecho.rota,progresso),andando:true,progresso};
  const {alvo,slot}=trecho,[x,z]=alvo.abordagem;
  return {local:{x,y:.018,z,angulo:Math.atan2(x-alvo.x,z-alvo.z)},andando:false,progresso,
    id:lista.find(l=>l.slot===slot).id};
}
const mapa={loja:'mercado',oficina:'fabrica',festas:'salao'};
const montar=pontos=>{
  const medidas=[];let total=0;
  for(let i=1;i<pontos.length;i++){
    const ini=pontos[i-1],fim=pontos[i],distancia=Math.hypot(fim[0]-ini[0],fim[1]-ini[1]);
    if(distancia>.01){medidas.push({ini,fim,distancia,inicio:total});total+=distancia;}
  }
  return {medidas,total};
};
const rotas=new Map();
export function rotasLimpeza(setor,funcionario){
  const chave=setor+':'+funcionario;
  if(rotas.has(chave))return rotas.get(chave);
  const entrada=SETORES_MAPA[mapa[setor]??setor].entrada;
  const [x,z]=entrada, faixa=9.3+funcionario*.25;
  // A lateral leste contorna a praça e alcança a recepção da farmácia pelo sul.
  const rua=setor==='farmacia'
    ?[[P.porta[0],faixa],[30.15,faixa],[30.15,4.1],[29.35,2.02],[29.35,-6.85],[x,-6.85]]
    :[[P.porta[0],faixa],[x,faixa]];
  const trecho=[P.corredor,P.porta,P.entrada,...rua,[x,z],...postos[setor]];
  const casa=[P.estoque,bancada];
  const retirar=montar([esperaEquipeLimpeza(funcionario),bancada,P.estoque]);
  const garagem=[P.descarte,bancada,P.estoque,bancada,esperaEquipeLimpeza(funcionario)];
  const lavarIda=montar([P.descarte,bancada,[37.36,4.81],P.lavagem]);
  const lavarVolta=montar([P.lavagem,[37.36,4.81],bancada,P.estoque,bancada,esperaEquipeLimpeza(funcionario)]);
  const resultado={retirar,ida:montar([...casa,...trecho]),volta:montar([...trecho].reverse().concat([bancada,P.descarte])),
    guardar:montar(garagem),lavarIda,lavarVolta};
  rotas.set(chave,resultado);
  return resultado;
}
export const intervaloTrajetoLimpeza=trajeto=>Math.max(2,Math.ceil(trajeto.total/3.4));
export const posicaoLogistica=(setor,funcionario,fase,progresso)=>posicaoEntrega(rotasLimpeza(setor,funcionario)[fase],progresso);
