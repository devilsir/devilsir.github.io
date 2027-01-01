import {MODELS,VENDORS} from './models.js';
import {NAMED_PARTS} from './hardware-expansion.js';
import {ANNOUNCEMENTS} from './market-expansion.js';

export const MARKET_EXPANSION_EVENTS=[
 {id:'nvLic2025',date:'2025-04-09',kind:'fato',t:'EUA passam a exigir licença para NVIDIA H20',f:'A NVIDIA informou à SEC que exportar a linha H20 para China e outras jurisdições designadas exigiria licença.',c:'Na simulação, disponibilidade de aceleradores fica menor; fornecedores e rotas alternativas se tornam mais atraentes.',areas:['semicondutores','comércio exterior'],fx:{chips:1.18},reg:'ctrl',dur:110,ramp:6,src:'https://www.sec.gov/Archives/edgar/data/1045810/000104581025000082/nvda-20250409.htm',chk:'busca'},
 {id:'amdLic2025',date:'2025-04-15',kind:'fato',t:'AMD confirma exigência de licenças para MI308',f:'A AMD comunicou à SEC que novos requisitos dos EUA atingiriam vendas dos aceleradores MI308 a determinadas jurisdições.',c:'O jogo simula maior custo e prazo de importação, sem supor que as vendas reais foram totalmente proibidas.',areas:['semicondutores','comércio exterior'],fx:{chips:1.22,frete:1.08},reg:'ctrl',dur:110,ramp:7,src:'https://www.sec.gov/Archives/edgar/data/2488/000000248825000039/amd-20250415.htm',chk:'busca'},
 {id:'mi500announce',date:'2026-07-23',kind:'anuncio',t:'AMD anuncia MI500 no roadmap de 2027',f:'A fabricante reafirma a previsão para a próxima geração MI500 durante o Advancing AI 2026.',c:'Empresas ponderam esperar uma nova geração ou adquirir máquinas hoje. A disponibilidade no jogo será aproximada.',areas:['tecnologia','chips'],dur:45,ramp:5,src:ANNOUNCEMENTS.mi500,chk:'busca'},
 {id:'nemotron4announce',date:'2026-12-01',kind:'anuncio',t:'NVIDIA apresenta planos para Nemotron 4',f:'NVIDIA prevê que o Nemotron 4 Super abra a nova família no começo de 2027, com outros tamanhos em desenvolvimento.',c:'Na simulação, opções de modelos locais e concorrência empresarial ganham relevância.',areas:['modelos','agentes'],dur:45,ramp:5,src:ANNOUNCEMENTS.nemotron4,chk:'pagina'},
 {id:'forecastIntro',date:'2027-01-01',kind:'ficcao',t:'Começa a era de cenários prospectivos',f:'A cronologia histórica deste jogo termina em dezembro de 2026. A partir daqui, datas de lançamentos são simuladas: alguns modelos e chips têm anúncios documentados, outros são cenários inventados.',c:'A competição continua até 2030 com mudanças de preço, eficiência, acesso e mercados, sem representar previsão factual.',areas:['cronologia','projeções'],dur:3,ramp:1},
 {id:'futurePackaging',date:'2027-05-16',kind:'ficcao',t:'Cenário: encapsulamento e memória disputados por IA',f:'Hipótese de descompasso entre capacidade de fabricação de aceleradores, memória de alta largura de banda e demanda de datacenters.',c:'Estoque de GPUs cai, memória encarece e o planejamento de compras ganha importância.',areas:['chips','memória','oferta'],fx:{chips:1.22,memoria:1.35},dur:160,ramp:22},
 {id:'futureTrade',date:'2028-04-11',kind:'ficcao',t:'Cenário: nova disputa comercial por semicondutores',f:'Hipótese de novas condições comerciais e licenças de exportação, motivadas por competição tecnológica. Não descreve uma medida já anunciada nem um conflito real.',c:'Mercados mais expostos pagam mais e esperam mais pelas GPU; capacidade já instalada ganha valor.',areas:['geopolítica','chips','frete'],fx:{chips:1.35,frete:1.18},reg:'ctrl',dur:145,ramp:15},
 {id:'futureMaterials',date:'2029-02-15',kind:'ficcao',t:'Cenário: gargalo em materiais de ponta',f:'Simulação de limitação na oferta de insumos usados por fábricas de semicondutores e memória.',c:'Preços e prazos sobem. Revender componentes antigos pode compensar, mas também haver falta de substitutos.',areas:['cadeia produtiva','chips'],fx:{chips:1.35,memoria:1.16},dur:120,ramp:15},
 {id:'futureSupply',date:'2030-03-18',kind:'ficcao',t:'Cenário: diversificação de fornecedores alivia chips',f:'Hipótese de novas fábricas e cadeias independentes surgirem após anos de investimento.',c:'O jogo reduz preços e facilita encomendas por um período, sem pressupor que a capacidade real crescerá assim.',areas:['indústria','chips','oferta'],fx:{chips:.8,memoria:.88},dur:175,ramp:30},
];
for(const m of MODELS.filter(m=>m.family)){
  const future=!!m.status, announced=m.status==='announced', source=m.src;
  MARKET_EXPANSION_EVENTS.push({id:'catalog_'+m.id,date:m.date,kind:announced?'projecao':future?'ficcao':'lancamento',
    t:(announced?'Projeção de lançamento: ':future?'Cenário: ':'Chega ao mercado: ')+m.n,
    f:future?m.note:VENDORS[m.v].n+' apresenta '+m.n+'. '+(m.note||''),
    c:future?'Dentro do cenário, a nova versão chega ao mercado. As notas, os efeitos de concorrência e os preços são simulados.':'O catálogo do jogo ganha uma alternativa, com características de desempenho e custos simuladas.',
    areas:['modelos',m.mediaPurpose?'mídia':'concorrência'],dur:45,ramp:10,fx:{demanda:1.02},src:source,chk:m.chk});
}
for(const [id,p] of Object.entries(NAMED_PARTS)){
  MARKET_EXPANSION_EVENTS.push({id:'hardware_'+id,date:p.from,kind:p.status==='announced'?'projecao':p.status?'ficcao':'lancamento',
    t:(p.status==='announced'?'Roadmap no jogo: ':p.status?'Cenário: ':'Hardware: ')+p.n,
    f:p.tag,c:'O hardware entra no catálogo de peças na simulação, alterando opções de compra e montagem. Disponibilidade, desempenho e efeitos nos índices são hipotéticos.',
    areas:['GPUs','semicondutores'],dur:60,ramp:12,fx:{chips:.97},src:p.src,chk:p.src?'busca':undefined});
}
for(const e of MARKET_EXPANSION_EVENTS)e.expansion=true;
