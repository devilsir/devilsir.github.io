// Pontuação da experiência de cada compra. Não confundir com a qualidade do lote.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const numero=(x,fallback=0)=>Number.isFinite(x)?x:fallback;
const nomes={loja:'Loja',praca:'Praça'};
const limites={loja:{menos:5,mais:3},praca:{menos:3,mais:2}};

export function avaliarCompra({
  canal='loja',qualidade=75,higiene=90,preco=1,espera=0,paladar=0,comentario='',atacado=0,
  atendido=false,degustou=false,ambiente=0,
}={}) {
  const q=clamp(numero(qualidade,75),0,100);
  const limpeza=clamp(numero(higiene,90),0,100);
  const valor=clamp(numero(preco,1),.1,5);
  const fila=clamp(numero(espera),0,90);
  const comum=clamp(numero(atacado),0,1);
  const sabor=clamp(numero(paladar),-2,2);
  const fatores=[];
  let nota=q;
  const efeito=(peso,motivo)=>{nota+=peso;if(peso<0)fatores.push({peso,motivo});};
  if(q<72)fatores.push({peso:-(74-q),motivo:canal==='praca'?'A porção ficou abaixo da qualidade esperada. Reveja a matéria-prima e o processamento.':'A qualidade da bebida ficou abaixo do esperado. Confira as análises e o próximo lote.'});
  if(canal==='loja'&&valor>1.06)efeito(-Math.min(24,Math.round((valor-1.06)*67)),'O preço ficou alto para o que a bebida entregou. Compare com o preço de referência.');
  else if(canal==='loja'&&valor<.93)efeito(2,'');
  if(fila>=6)efeito(-Math.min(23,Math.round((fila-4)*(canal==='praca'?1.6:1.5))), 'O atendimento demorou. Evite deixar o cliente esperando no balcão.');
  if(limpeza<76)efeito(-Math.min(31,Math.round((76-limpeza)*.69)), canal==='praca'?'A área de consumo pareceu mal cuidada. Reforce a limpeza.':'A organização e a limpeza da loja incomodaram. Faça a higienização.');
  if(comum)efeito(-Math.round(comum*7),'A bebida de atacado pareceu comum. Use-a para repor a prateleira, mas destaque as bebidas da casa.');
  if(sabor)efeito(sabor*2,comentario||'O sabor não combinou com o paladar do visitante.');
  nota+=Number(!!atendido)+Number(!!degustou)+clamp(numero(ambiente)*.18,0,2);
  if(limpeza<56)nota=Math.min(nota,62);
  if(fila>=16)nota=Math.min(nota,69);
  if(valor>=1.24&&q<87)nota=Math.min(nota,71);
  if(comum>=.5)nota=Math.min(nota,79);
  nota=clamp(Math.round(nota),0,100);
  const variacao=nota>=89?2:nota>=83?1:nota>=73?0:nota>=65?-1:nota>=53?-2:-3;
  const problemas=fatores.sort((a,b)=>a.peso-b.peso);
  const sugestao=problemas[0]?.motivo;
  const titulo=variacao<0?'Compra com ressalvas':variacao>0?'Compra bem avaliada':'Compra sem destaque';
  const detalhe=variacao>0 ?
    (sabor>0&&comentario?comentario:canal==='praca'?'O visitante elogiou a qualidade da porção.':'A qualidade justificou o preço e o atendimento correu bem.') :
    sugestao||(variacao<0?'O produto não correspondeu à expectativa do visitante.':'A compra correu bem, mas não se destacou.');
  return {nota,variacao,titulo,detalhe};
}

export function registrarAvaliacaoCliente(s,canal,r) {
  if(!nomes[canal]||!r||!Array.isArray(s.eventos)||!Number.isFinite(s.reputacao))return false;
  const prefixo=nomes[canal]+' · ';
  let menos=0,mais=0;
  for(const e of s.eventos)if(e.dia===s.dia&&e.titulo.startsWith(prefixo)) {
    if(e.variacao<0)menos-=e.variacao;
    if(e.variacao>0)mais+=e.variacao;
  }
  const desejado=clamp(numero(r.variacao),-3,2);
  const variacao=clamp(desejado,-Math.max(0,limites[canal].menos-menos),Math.max(0,limites[canal].mais-mais));
  if(desejado!==0&&variacao===0)return false;
  const titulo=prefixo+r.titulo;
  const texto=typeof r.detalhe==='string'?r.detalhe:'';
  const nota=Number.isFinite(r.nota)?r.nota+'/100. '+texto:texto;
  // Não encher o histórico com o mesmo diagnóstico neutro.
  if(variacao===0&&s.eventos.some(e=>e.dia===s.dia&&e.titulo===titulo))return false;
  s.reputacao=clamp(Math.round((s.reputacao+variacao)*100)/100,0,100);
  s.eventos.unshift({dia:s.dia,tipo:variacao<0?'reclamacao':variacao>0?'elogio':canal,titulo,nota,variacao});
  s.eventos.splice(24);
  if(Array.isArray(s.diario)){
    s.diario.unshift('Dia '+s.dia+' · '+titulo+'. '+nota);
    s.diario.splice(24);
  }
  return true;
}
