import { areaOrganizada,sobrepoe } from './organizacao_vinicola.js';
export const ENTRADA_MERCADO = 4.7;
export const PROFUNDIDADE_ADEGA = 2.82;
export const ESCADA_ADEGA = { x:5.05,minX:4.27,maxX:5.83,inicio:3.7,fim:-1.92,degraus:15 };
export const CORPO_BALCAO_MERCADO = {x:3.08,z:-3.23,largura:3.18,profundidade:1.06};
const {x:balcaoX,z:balcaoZ,largura:balcaoL,profundidade:balcaoP} = CORPO_BALCAO_MERCADO;
export const BALCAO_MERCADO = [balcaoX,balcaoZ+1.22];
export function posicaoBalcao(estado) {
  const pos = estado.organizacao?.['mercado:balcao'];
  return pos ? {...pos,angulo:pos.giro*Math.PI/2} : {x:balcaoX,z:balcaoZ,angulo:0,guardado:false};
}
export const FUNDOS_MERCADO = [5.5,9.7,13.9];
export const PRATELEIRAS_AMPLIACAO = [
  [], [[-3.56,-8.88],[3.56,-8.88]], [[-3.56,-13.08],[3.56,-13.08]],
];
export const CAPACIDADE_PRATELEIRA_MERCADO = 27;

export function distribuirGarrafasMercado(lotes,secoes) {
  const prateleiras = secoes.map(tipos => ({tipos,ocupacao:0,garrafas:new Map()}));
  let livres=prateleiras.reduce((n,e)=>n+(e.tipos?CAPACIDADE_PRATELEIRA_MERCADO:0),0);
  for (const lote of lotes) {
    if(livres===0)break;
    const tipo = lote.bebida !== 'vinho' ? 'bebida' : lote.barril === 'inox' ? 'vinho' : 'reserva';
    for (let i=0;i<lote.qtd&&livres>0;i++) {
      let melhor, custo = Infinity;
      for (const estante of prateleiras) {
        if (!estante.tipos || estante.ocupacao >= CAPACIDADE_PRATELEIRA_MERCADO) continue;
        const prioridade = estante.ocupacao + (estante.tipos.includes(tipo) ? 0 : CAPACIDADE_PRATELEIRA_MERCADO);
        if (prioridade < custo) { melhor = estante; custo = prioridade; }
      }
      if (!melhor) break;
      melhor.ocupacao++; livres--;
      melhor.garrafas.set(lote,(melhor.garrafas.get(lote) ?? 0)+1);
    }
  }
  return prateleiras.map(({garrafas}) => [...garrafas].map(([lote,qtd]) => ({...lote,qtd})));
}

export function obstaculosAmpliacao(nivel) {
  const barreiras = [];
  for (let i=1;i<=nivel;i++) {
    const z = -FUNDOS_MERCADO[i-1];
    barreiras.push([-6.05,-1.52,z-.1,z+.1],[1.52,6.05,z-.1,z+.1]);
    for (const [x,z] of PRATELEIRAS_AMPLIACAO[i]) barreiras.push([x-1.41,x+1.41,z-.29,z+.31]);
  }
  return barreiras;
}

export const MOVEIS_MERCADO = [
  { nome:'Prateleira', area:[-4.20,-3.61,-2.16,1.4] },
  { nome:'Prateleira', area:[-1.28,1,-1.29,-.66] },
  { nome:'Balcão', area:[balcaoX-balcaoL/2,balcaoX+balcaoL/2,balcaoZ-balcaoP/2,balcaoZ+balcaoP/2] },
  { nome:'Escada', area:[4.21,5.89,-1.93,3.71] },
];

const local = (nome,x,z,angulo=0) => ({ nome,x,z,angulo });
export const POSICOES_MERCADO = {
  cristaleira:[
    local('Parede esquerda ao fundo',-5.964,-3.75,Math.PI/2),
    local('Parede direita ao fundo',5.964,-4.20,-Math.PI/2),
  ],
  plantas:[
    local('Fachada',0,5.28), local('Dentro das vitrines',0,3.7), local('Calçada',0,6.62),
  ],
  tapete:[
    local('Entrada',0,3.72), local('Corredor',-1.62,1.78), local('Frente do balcão',...BALCAO_MERCADO),
  ],
  quadros:[
    local('Parede do fundo',-2.7,-5.37), local('Parede esquerda',-5.88,-2.77,Math.PI/2), local('Parede direita',5.88,-3.64,-Math.PI/2),
  ],
  pendentes:[
    local('Salão da entrada',0,1.82), local('Centro do salão',0,-.38), local('Fundo do salão',0,-3.42),
  ],
  banco:[
    local('Junto à vitrine esquerda',-5.43,2.7), local('Parede esquerda ao fundo',-5.52,-3.76),
    local('Parede do fundo',1.08,-4.97,-Math.PI/2),
  ],
  degustacao:[
    local('Fundo à esquerda',-3.64,-3.34), local('Fundo central',1.42,-4.37), local('Salão da entrada',.40,1.69),
  ],
  fachada:[
    local('Centro da fachada',0,4.81), local('Extremidade esquerda',-3.34,4.81), local('Extremidade direita',3.34,4.81),
  ],
};

// Reservas incluem os acessórios que aparecem ao subir de nível.
const reservasDecoracao = {
  plantas:[[-4.20,-1.75,-.32,.34],[1.75,4.20,-.32,.34]],
  banco:[[-.27,.26,-1.42,.85]],
  degustacao:[[-.93,.93,-.39,.70]],
};

export function posicaoDecoracao(estado,id) {
  const pos = estado.organizacao?.[`mercado:decoracao-${id}`];
  if (pos) return {...pos,angulo:pos.giro*Math.PI/2,nome:pos.guardado ? 'Depósito' : 'Posição personalizada'};
  return posicaoDecoracaoOriginal(estado,id);
}

export function posicaoDecoracaoOriginal(estado,id) {
  const locais = POSICOES_MERCADO[id];
  return locais[estado.posicoesDecoracao?.[id]] ?? locais[0];
}

export function pontoDecoracao(pos,x,z) {
  const cos = Math.cos(pos.angulo), sin = Math.sin(pos.angulo);
  return [pos.x+x*cos+z*sin,pos.z+z*cos-x*sin];
}

function areasDecoracao(id,pos) {
  return (reservasDecoracao[id] ?? []).map(([x0,x1,z0,z1]) => {
    const cantos = [[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(([x,z]) => pontoDecoracao(pos,x,z));
    const xs = cantos.map(([x]) => x), zs = cantos.map(([,z]) => z);
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  });
}

export function obstaculosDecoracao(estado) {
  return Object.keys(reservasDecoracao).flatMap(id => {
    const pos = posicaoDecoracao(estado,id);
    return estado.decoracoes[id] && !pos.guardado ? areasDecoracao(id,pos) : [];
  });
}

const limitesMercado = (s,fora=false) => [-5.9,5.9,-(FUNDOS_MERCADO[s.ampliacaoMercado]??FUNDOS_MERCADO[0])+.18,fora?8.1:4.48];
const giroPos = p => ({x:p.x,z:p.z,giro:((Math.round(p.angulo/(Math.PI/2))%4)+4)%4});
const centroArea = ([a,b,c,d]) => ({x:(a+b)/2,z:(c+d)/2,giro:0});
const medidasArea = ([a,b,c,d]) => [-(b-a)/2,(b-a)/2,-(d-c)/2,(d-c)/2];
export const VITRINE_BASE_MERCADO={x:-2.4,z:-4.905,giro:0};
export const VITRINE_MEDIDAS_MERCADO=[-.99,.99,-.36,.36];

export function reservasFixasMercado(s) {
  const n=s.ampliacaoMercado??0;
  const reservas=[MOVEIS_MERCADO[3].area,[-1.12,1.12,3.22,4.72]];
  for(let i=0;i<n;i++) {
    const z=-FUNDOS_MERCADO[i];
    reservas.push([-6.05,-1.52,z-.1,z+.1],[1.52,6.05,z-.1,z+.1],[-1.37,1.37,z-.68,z+.74]);
  }
  return reservas;
}

export function ocupacaoMercado(s,excluir='') {
  const areas=reservasFixasMercado(s);
  const org=s.organizacao??{};
  function inserir(id,base,medidas) {
    if(id===excluir)return;
    const pos=org['mercado:'+id]??base;
    if(!pos.guardado)areas.push(areaOrganizada(medidas,pos));
  }
  inserir('balcao',{x:balcaoX,z:balcaoZ,giro:0},[-balcaoL/2,balcaoL/2,-1.36,1.53]);
  for(let sala=0;sala<=(s.ampliacaoMercado??0);sala++) {
    if(sala===0) {
      for(let i=0;i<2;i++) {
        const area=MOVEIS_MERCADO[i].area;
        // O pivô do organizador é o centro real do expositor, inclusive em giros.
        inserir('estante-0-'+i,centroArea(area),medidasArea(area));
      }
    } else for(const [i,[x,z]] of (PRATELEIRAS_AMPLIACAO[sala]??[]).entries()) {
      inserir('estante-'+sala+'-'+i,{x,z,giro:0},[-1.41,1.41,-.29,.31]);
    }
  }
  if(s.equipamentos?.vitrine)inserir('vitrine',VITRINE_BASE_MERCADO,VITRINE_MEDIDAS_MERCADO);
  for(const id of Object.keys(reservasDecoracao)) {
    if(excluir==='decoracao-'+id||!s.decoracoes?.[id]) continue;
    const pos=posicaoDecoracao(s,id);
    if(!pos.guardado)areas.push(...areasDecoracao(id,pos));
  }
  return areas;
}

function livre(areas,ocupadas,limite) {
  return areas.every(q=>q[0]>=limite[0]&&q[1]<=limite[1]&&q[2]>=limite[2]&&q[3]<=limite[3]&&
    !ocupadas.some(b=>sobrepoe(q,b,.10)));
}

export function posicaoDisponivel(s,id,indice) {
  const pos=POSICOES_MERCADO[id]?.[indice];
  return !!pos&&livre(areasDecoracao(id,pos),ocupacaoMercado(s,'decoracao-'+id),limitesMercado(s,id==='plantas'));
}

function gradePosicoes(limite) {
  const ps=[];
  for(let z=limite[3]-.6;z>limite[2]+.25;z-=.62) {
    for(const x of [-5.43,5.42,-4.72,4.7,-3.34,3.35,-2.02,2.07,-.62,.64,0]) {
      for(const giro of [0,1,2,3]) ps.push({x,z:Math.round(z*100)/100,giro});
    }
  }
  return ps;
}

export function encaixarDecoracao(s,id,{respeitarDeposito=true}={}) {
  const locais=POSICOES_MERCADO[id];
  if(!locais)return null;
  const indice=s.posicoesDecoracao?.[id]??0,original=locais[indice]??locais[0];
  const chave='mercado:decoracao-'+id,atual=s.organizacao?.[chave];
  if(atual?.guardado&&respeitarDeposito)return {indice,pos:atual};
  const limite=limitesMercado(s,id==='plantas'), ocupadas=ocupacaoMercado(s,'decoracao-'+id);
  const cabe=pos=>livre(areasDecoracao(id,{...pos,angulo:pos.giro*Math.PI/2}),ocupadas,limite);
  if(atual&&!atual.guardado&&cabe(atual))return {indice,pos:atual};
  for(const i of new Set([indice,...locais.keys()])) {
    if(locais[i]&&livre(areasDecoracao(id,locais[i]),ocupadas,limite)) return {indice:i,pos:null};
  }
  const pos=gradePosicoes(limite).find(cabe);
  return {indice,pos:pos??{...giroPos(original),guardado:true}};
}

export function encaixarVitrineMercado(s,{respeitarDeposito=true}={}) {
  const atual=s.organizacao?.['mercado:vitrine'];
  if(atual?.guardado&&respeitarDeposito)return atual;
  const limite=limitesMercado(s),ocupadas=ocupacaoMercado(s,'vitrine');
  const cabe=pos=>livre([areaOrganizada(VITRINE_MEDIDAS_MERCADO,pos)],ocupadas,limite);
  if(atual&&!atual.guardado&&cabe(atual))return atual;
  if(cabe(VITRINE_BASE_MERCADO))return null;
  return gradePosicoes(limite).find(cabe)??{...VITRINE_BASE_MERCADO,guardado:true};
}

function salvarPosicao(s,chave,pos) {
  s.organizacao??={};
  if(pos)s.organizacao[chave]=pos; else delete s.organizacao[chave];
}

export function atualizarEncaixeDecoracao(s,id,plano=encaixarDecoracao(s,id)) {
  if(!plano)return;
  s.posicoesDecoracao[id]=plano.indice;
  salvarPosicao(s,'mercado:decoracao-'+id,plano.pos);
}

export function atualizarEncaixeVitrine(s,plano=encaixarVitrineMercado(s)) {
  salvarPosicao(s,'mercado:vitrine',plano);
}

export function reconciliarPosicoesMercado(s) {
  // Posições manuais válidas têm precedência sobre móveis que ainda estavam no padrão.
  const ids=Object.keys(reservasDecoracao).filter(id=>s.decoracoes?.[id]);
  for(const id of ids.filter(id=>!s.organizacao?.['mercado:decoracao-'+id]))atualizarEncaixeDecoracao(s,id);
  if(s.equipamentos?.vitrine)atualizarEncaixeVitrine(s);
  for(const id of ids.filter(id=>s.organizacao?.['mercado:decoracao-'+id]))atualizarEncaixeDecoracao(s,id);
}