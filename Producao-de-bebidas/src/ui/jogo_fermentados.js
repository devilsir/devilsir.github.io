import {custoOperacionalSetor} from '../sim/verba_setores.js';

import {h} from './dom.js';
import {CSS_VITRINE_PRACA,iconeAcaoPraca,miniaturaProdutoPraca} from './jogo_fermentados_visuais.js';
import {painelExpansaoPlantacao} from './jogo_plantacao.js';
import {bonusColheitaPlantacao} from '../sim/expansao_plantacao.js';
import {
  INGREDIENTES_FERMENTADOS as I,MAQUINAS_FERMENTADOS as M,PRODUTOS_FERMENTADOS as P,
  AMPLIACOES_PRACA,DECORACOES_PRACA,comprarIngredienteFermentado,plantarIngrediente,
  colherIngrediente,canteirosHorta,comprarMaquinaFermentados,iniciarLoteFermentado,planejamentoFermentados,reporPraca,venderPraca,
  ampliarPraca,comprarDecoracaoPraca,estadoPraca,CATEGORIAS_PRODUTOS_PRACA,comprarBebidaPraca,podeComprarBebidaPraca,
} from '../sim/fermentados.js';

const reais=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const dinheiro=n=>reais.format(n);
const btn=(label,onclick,id,disabled=false,icone=null)=>h('button',{type:'button',class:'bt mini',disabled,onclick,'data-jogo-foco':id},iconeAcaoPraca(icone),label);
const linha=(...conteudo)=>h('div',{class:'jogo-acoes'},...conteudo);
const p=txt=>h('p',{class:'jogo-texto'},txt);
const card=(tit,...conteudo)=>h('section',{class:'jogo-card'},h('h3',{},tit),...conteudo);
const item=(nome,info,...acoes)=>h('article',{},h('strong',{},nome),h('small',{},info),linha(...acoes));
const grade=(...items)=>h('div',{class:'jogo-setores'},...items);
const falta=(q,um,muitos)=>q+' '+(q===1?um:muitos);
const relogio=(fim,agora)=>{
  const seg=Math.max(0,Math.ceil(fim-agora));
  return seg<60 ? seg+' s' : Math.floor(seg/60)+' min '+seg%60+' s';
};
function acao(jogo,fn,motivo) {
  return ()=>jogo.acao(fn,motivo);
}
export function produtoDaEstacao(maquina,atual) {
  return P[atual]?.maquina === maquina ? atual : Object.keys(P).find(id=>P[id].maquina===maquina) ?? 'pao';
}

function botaoAba(jogo,titulo,id) {
  const selecionado=(jogo.filtroFermentados??'lotes')===id;
  return h('button',{type:'button',class:'bt '+(selecionado?'jogo-ativa':''),'aria-pressed':String(selecionado),
    'data-jogo-foco':'fermentados-'+id,onclick:()=>{jogo.filtroFermentados=id;jogo.render();jogo.focar('fermentados-'+id);}},titulo);
}
function produzir(jogo,s,f) {
  const id=Object.hasOwn(P,jogo.produtoFermentado)&&P[jogo.produtoFermentado].maquina ? jogo.produtoFermentado : 'pao';
  const d=P[id];
  const lote=f.lotes[id];
  const plano=planejamentoFermentados(s,id), contaFila=plano.fila.filter(l=>l.id===id).length;
  const pendente=!!plano.ativo||plano.fila.length>0;
  const trabalhos=Object.entries(M).flatMap(([k,m])=>{
    const atual=Object.entries(f.lotes).find(([id])=>P[id]?.maquina===k);
    const fila=f.filas?.[k]??[];
    if(!atual&&!fila.length)return [];
    const etapas=[...(atual?[P[atual[0]].nome+' · em curso, '+relogio(atual[1].prontoEm,s.tempo)]:[]),
      ...fila.map((l,i)=>(i+1)+'º '+P[l.id].nome)];
    return [item(m.nome,etapas.join(' • '))];
  });
  const faltas=[
    ...Object.entries(d.insumos).filter(([k,n])=>(f.ingredientes[k]??0)<n).map(([k,n])=>I[k].nome+' ('+(n-(f.ingredientes[k]??0))+' a mais)'),
    ...plano.faltasComponentes.map(({id,qtd})=>P[id].nome+' ('+qtd+' a mais no estoque da fábrica)'),
  ];
  const componentes=Object.entries(d.componentes??{}).map(([k,n])=>n+' × '+P[k].nome);
  const insumosLote=Object.entries(d.insumos).map(([k,n])=>n+' × '+I[k].nome);
  const selecao=h('select',{id:'receita-fermentada',name:'receita-fermentada',autocomplete:'off','data-jogo-foco':'receita-fermentada',
    onchange:e=>{jogo.produtoFermentado=e.target.value;jogo.render();jogo.focar('receita-fermentada');}},
    ...Object.keys(CATEGORIAS_PRODUTOS_PRACA).flatMap(cat=>{
      const receitas=Object.entries(P).filter(([,v])=>v.maquina&&v.categoria===cat);
      return receitas.length?[h('optgroup',{label:CATEGORIAS_PRODUTOS_PRACA[cat]},
        ...receitas.map(([k,v])=>h('option',{value:k,selected:k===id},v.nome)))]:[];
    }));
  return card('Produzir um lote',h('div',{class:'jogo-filtros'},h('label',{for:'receita-fermentada'},'Produto',selecao)),
    p(d.processo+' · '+d.descricao),
    grade(item('Estação',M[d.maquina].nome+(f.maquinas[d.maquina]?' · instalada':' · falta instalar')),
      insumosLote.length&&item('Insumos por lote',insumosLote.join(' · ')),
      componentes.length&&item('Do estoque da fábrica',componentes.join(' · ')),
      item('Rendimento no jogo',falta(d.rendimento,'porção','porções')+' · '+relogio(d.duracao,0)),
      item('Estoque da fábrica',falta(f.estoque[id]??0,'porção pronta','porções prontas'))),
    lote&&p('Em processamento. Termina em '+relogio(lote.prontoEm,s.tempo)+' de jogo.'),
    contaFila>0&&p(contaFila+' deste produto na fila.'),
    p({equipamento:'Instale esta estação antes de produzir.',insumos:'Faltam: '+faltas.join(', ')+'.',
      estoque:'O estoque deste produto não comporta outro lote.',fila:'A fila desta estação está cheia.'}[plano.motivo] ??
      (pendente?'A estação está ocupada. O próximo lote espera na fila; os insumos são reservados agora.':'A estação está livre.')),
    linha(btn(pendente?'Colocar na fila':'Iniciar lote',acao(jogo,()=>iniciarLoteFermentado(s,id),
      'Confira os insumos, a estação, o estoque e a fila.'),'iniciar-'+id,!plano.pode)),
    h('hr',{}),h('h4',{},'Lotes da oficina'),
    trabalhos.length?grade(...trabalhos):p('Nenhum lote ativo nem em espera. O tempo avança durante a visita, não no menu de gestão.'),
    linha(btn('Ver estoques da praça',()=>jogo.irTab('praca'),'ver-praca')));
}
function equipar(jogo,s,f) {
  const modelos={padaria:'padaria-forno',laticinios:'laticinios-cuba',vegetais:'lavadora-vegetais',macerador:'macerador-licores'};
  return card('Equipamentos da oficina',p('Cada estação opera um lote por vez e tem sua própria fila. Estações diferentes trabalham ao mesmo tempo.'),
    grade(...Object.entries(M).map(([id,d])=>item(d.nome,d.descricao,
      linha(btn(f.maquinas[id]?'Instalado':'Instalar · '+dinheiro(d.custo),acao(jogo,()=>comprarMaquinaFermentados(s,id),'Não foi possível instalar a estação.'),'maquina-'+id,
        !!f.maquinas[id]||s.caixa<d.custo),h('a',{class:'bt mini',href:'?catalogo=1&modelo=jogo-oficina-'+modelos[id],target:'_blank',rel:'noopener'},'Ver modelo 3D'))))));
}
function insumos(jogo,s,f) {
  return card('Comprar insumos',grade(...Object.entries(I).map(([id,d])=>item(d.nome,
    falta(f.ingredientes[id]??0,'unidade em estoque','unidades em estoque'),
    btn('Comprar '+d.quantidade+' · '+dinheiro(custoOperacionalSetor(s,'fabrica',d.preco)),acao(jogo,()=>comprarIngredienteFermentado(s,id),'Não foi possível comprar este insumo.'),'insumo-fermentado-'+id,s.caixa<custoOperacionalSetor(s,'fabrica',d.preco))))));
}
function horta(jogo,s,f) {
  const beds = canteirosHorta(s), cultivos = f.cultivos;
  const foco = beds.find(d=>d.id===jogo.canteiroFermentado) ?? beds[0];
  const atual = cultivos[foco.id];
  const st = c=>c.prontoEm<=s.tempo?'pronto para colher':'colheita em '+relogio(c.prontoEm,s.tempo);
  const escolhas = jogo.culturasHorta ??= {};
  const escolhido = I[escolhas[foco.id]]?.cultivo ? escolhas[foco.id] : foco.sugestao, d = I[atual?.cultura ?? escolhido];
  return card('Canteiros da horta e do pomar',p('Escolha o que plantar em cada canteiro. Eles são independentes, inclusive para a mesma cultura.'),
    h('h4',{},'Canteiro '+foco.numero),atual ? linha(p(d.nome+' · '+st(atual)),
      btn('Colher '+d.nome,acao(jogo,()=>colherIngrediente(s,foco.id),'O canteiro ainda não está pronto ou o estoque está cheio.'),'colher-'+foco.id,atual.prontoEm>s.tempo)) :
      linha(h('label',{for:'horta-cultura'},'O que plantar?',h('select',{id:'horta-cultura',name:'horta-cultura',autocomplete:'off','data-jogo-foco':'horta-cultura',
        onchange:e=>{escolhas[foco.id]=e.target.value;jogo.render();jogo.focar('horta-cultura');}},
        ...Object.entries(I).filter(([,d])=>d.cultivo).map(([id,d])=>h('option',{value:id,selected:id===escolhido},d.nome)))),
      btn('Plantar · '+dinheiro(custoOperacionalSetor(s,'fabrica',d.cultivo.custo)),acao(jogo,()=>plantarIngrediente(s,foco.id,escolhido),'Confira o saldo e se o canteiro está livre.'),'plantar-'+foco.id,s.caixa<custoOperacionalSetor(s,'fabrica',d.cultivo.custo))),
    p(bonusColheitaPlantacao(s,d.cultivo.rendimento,'horta')+' un. por colheita · '+relogio(d.cultivo.duracao,0)+' de cultivo no jogo.'),
    grade(...beds.map(b=>{
      const c=cultivos[b.id], ativo=b.id===foco.id;
      return item('Canteiro '+b.numero,c?I[c.cultura].nome+' · '+st(c):'Livre',
        h('button',{type:'button',class:'bt mini'+(ativo?' jogo-ativa':''),'aria-pressed':String(ativo),'data-jogo-foco':'canteiro-'+b.id,
          onclick:()=>{jogo.canteiroFermentado=b.id;jogo.render();jogo.focar('canteiro-'+b.id);}},ativo?'Selecionado':'Selecionar'));
    })));
}
export function painelFabrica(jogo,s) {
  const f=s.fermentados;
  const aba=jogo.filtroFermentados??'lotes';
  return h('div',{class:'jogo-pilha'},card('Oficina de fermentados',
    p('Pães, laticínios, vegetais de fermentação láctica e licores por maceração. Os processos são simulados, não são receitas para preparo real.'),
    linha(btn('Visitar a oficina em 3D',()=>jogo.visitar('fabrica'),'visitar-fabrica'),btn('Limpeza da oficina',()=>{jogo.irTab('higiene');jogo.focar('higiene-manual-oficina');},'ir-limpeza-oficina'))),
    h('div',{class:'jogo-compras-tabs',role:'group','aria-label':'Áreas da oficina'},
      botaoAba(jogo,'Produção','lotes'),botaoAba(jogo,'Insumos e cultivos','insumos'),botaoAba(jogo,'Equipamentos','maquinas'),botaoAba(jogo,'Referências','referencias')),
    aba==='insumos'?painelExpansaoPlantacao(jogo,s,'horta'):null,
    aba==='insumos'?horta(jogo,s,f):null,
    aba==='insumos'?insumos(jogo,s,f):aba==='maquinas'?equipar(jogo,s,f):aba==='referencias'?referenciasOficina():produzir(jogo,s,f));
}
const fontesOficina=[
  ['Padaria','Amassar, porcionar e assar. Os sanduíches são montados com ingredientes já produzidos.',
    ['MIWE · Forno profissional','https://www.miwe.de/us-en/produkte/produktion/backoefen/stikken-wagenbackoefen/miwe-roll-in-eplus-3-0.php'],
    ['Esmach · Amassadeiras e divisoras','https://www.esmach.com/en/about/']],
  ['Laticínios','Fermentados lácteos, separação da coalhada e maturação de queijos.',
    ['Tetra Pak · Produtos lácteos fermentados','https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products'],
    ['Tetra Pak · Cuba de queijo fresco','https://www.tetrapak.com/pt-br/solutions/integrated-solutions-equipment/processing-equipment/curd-making/Fresh-Cheese-Vat-Paddles']],
  ['Conservas','Preparar os vegetais e usar a linha de potes. No jogo, picles e chucrute são fermentados.',
    ['KRONEN · Lavagem e preparo de vegetais','https://www.kronen.eu/en/press-information/a-traditional-company-uses-kronen-machines-for-efficient-fresh-cut-processes']],
  ['Licores','Macerar frutas ou jambú em base já pronta, filtrar e engarrafar. Não se produz álcool nessa linha.',
    ['Tenco · Envasadora para bebidas e licores','https://www.tenco.it/en/macchina/enolmatic_/']],
];
function referenciasOficina(){
  return card('Referências da oficina',p('As fotos são dos fabricantes e serviram de referência. As máquinas do jogo são modelos 3D próprios. Não use os tempos ou ajustes da simulação como instrução de produção.'),
    grade(...fontesOficina.map(([nome,nota,...links])=>item(nome,nota,h('div',{class:'jogo-acoes'},
      ...links.map(([texto,url])=>h('a',{class:'bt mini',href:url,target:'_blank',rel:'noopener noreferrer'},texto)))))));
}
function produtoVitrine(jogo,s,status,id,d) {
  const f=s.fermentados;
  const pronto=f.estoque[id]??0, exposto=f.vitrine[id]??0;
  const qtdRepor=Math.min(pronto,Math.max(0,status.capacidade-status.ocupados));
  const porUnidade=dinheiro(d.preco)+(d.revenda?' por garrafa':' por porção');
  return h('article',{class:'praca-produto','data-produto-praca':id},
    miniaturaProdutoPraca(id),h('strong',{},d.nome),
    h('div',{},
      h('small',{class:'praca-produto-dados'},
        h('span',{},(d.revenda?'Depósito: ':'Fábrica: '),h('b',{},pronto)),h('span',{},'Vitrine: ',h('b',{},exposto))),
      h('small',{class:'praca-produto-preco'},porUnidade)),
    h('div',{class:'praca-produto-comandos'},
      d.revenda&&btn('Comprar '+d.revenda.qtd+' · '+dinheiro(custoOperacionalSetor(s,'praca',d.revenda.custo)),
        acao(jogo,()=>comprarBebidaPraca(s,id),'Confira o saldo e o espaço do depósito da Praça.'),
        'fornecedor-praca-'+id,!podeComprarBebidaPraca(s,id),'fornecedor'),
      linha(btn('Repor '+(qtdRepor||'vitrine'),acao(jogo,()=>reporPraca(s,id,qtdRepor),'O estoque acabou ou a vitrine está cheia.'),'repor-praca-'+id,!qtdRepor,'repor'),
        btn('Vender 1',acao(jogo,()=>venderPraca(s,id),'Não há estoque na vitrine ou o limite do dia foi atingido.'),'vender-praca-'+id,
          !exposto||status.atendidos>=status.limiteDiario,'vender'))));
}
export function painelPraca(jogo,s) {
  const f=s.fermentados, pr=f.praca, status=estadoPraca(s);
  const atual=AMPLIACOES_PRACA[pr.nivel], seguinte=AMPLIACOES_PRACA[pr.nivel+1];
  const categorias=[['todos','Tudo'],...Object.entries(CATEGORIAS_PRODUTOS_PRACA)];
  const filtro=categorias.some(([id])=>id===jogo.filtroProdutosPraca)?jogo.filtroProdutosPraca:'todos';
  const botoes=categorias.map(([id,nome])=>h('button',{
    type:'button',class:'bt mini'+(filtro===id?' jogo-ativa':''),'aria-pressed':String(filtro===id),
    'data-jogo-foco':'filtro-praca-'+id,onclick:()=>{jogo.filtroProdutosPraca=id;jogo.render();jogo.focar('filtro-praca-'+id);}
  },nome));
  const visiveis=Object.entries(P).filter(([,d])=>filtro==='todos'||d.categoria===filtro);
  return h('div',{class:'jogo-pilha'},
    card('Praça de alimentação',
      h('p',{class:'jogo-texto'},atual.nome+' · '+atual.mesas+' mesas / '+atual.lugares+' lugares · vitrine '+status.ocupados+'/'+status.capacidade+' porções · '+status.atendidos+'/'+status.limiteDiario+
        ' atendimentos hoje · receita da praça ',h('strong',{class:'jogo-dinheiro'+(status.receita>0?' jogo-ganho':'')},dinheiro(status.receita)),'.'),
      p('Reponha a vitrine com alimentos da fábrica ou compre refrigerantes de um fornecedor. As vendas automáticas acontecem enquanto o relógio do jogo anda, até atingir o limite do dia.'),
      linha(btn('Visitar praça em 3D',()=>jogo.visitar('praca'),'visitar-praca',false,'visitar'),
        btn('Voltar à produção',()=>jogo.irTab('fermentados'),'voltar-fabrica',false,'voltar'))),
    card('Vitrine e vendas',h('style',{},CSS_VITRINE_PRACA),
      h('div',{class:'jogo-acoes praca-categorias',role:'group','aria-label':'Categorias da vitrine'},...botoes),
      h('div',{class:'jogo-setores jogo-produtos-praca'},...visiveis.map(([id,d])=>produtoVitrine(jogo,s,status,id,d)))),
    card('Ampliar e decorar',seguinte ? linha(btn('Ampliar para '+seguinte.nome+' · '+dinheiro(seguinte.custo),
      acao(jogo,()=>ampliarPraca(s),'Saldo insuficiente para ampliar.'),'ampliar-praca',s.caixa<seguinte.custo,'ampliar')) : p('A praça já está no tamanho máximo.'),
      grade(...Object.entries(DECORACOES_PRACA).map(([id,d])=>item(d.nome,'+'+d.bonus+' atendimentos no limite diário',
        btn(pr.decoracoes[id]?'Instalada':'Comprar · '+dinheiro(d.custo),
          acao(jogo,()=>comprarDecoracaoPraca(s,id),'Não foi possível comprar a decoração.'),'decorar-praca-'+id,!!pr.decoracoes[id]||s.caixa<d.custo,'decorar'))))));
}

