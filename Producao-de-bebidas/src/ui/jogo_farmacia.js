import {custoOperacionalSetor} from '../sim/verba_setores.js';

import {h} from './dom.js';
import {icone} from './icones.js';
import {miniaturaCompra} from './miniaturas_compras.js';
import {idFarmaciaMiniatura} from './fontes_miniaturas_gestao.js';
import {CASOS_FARMACIA,MODOS_FARMACIA,EQUIPAMENTOS_FARMACIA,INSUMOS_FARMACIA,DECORACOES_FARMACIA,
  comprarFarmacia,comprarPostoFarmacia,capacidadeFarmacia,planejamentoFarmacia,casosAtivosFarmacia,iniciarCasoFarmacia,encerrarCasoFarmacia} from '../sim/farmacia.js';

const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=n=>moeda.format(n);
const button=(txt,fn,id,disabled=false,pressed)=>h('button',{class:'bt mini'+(pressed?' jogo-ativa':''),type:'button',
  onclick:fn,'data-jogo-foco':id,disabled,'aria-pressed':pressed==null?null:String(pressed)},txt);
const section=(titulo,...items)=>h('section',{class:'jogo-card'},h('h3',{},titulo),...items);
const grid=(...items)=>h('div',{class:'jogo-setores'},...items);
const item=(titulo,txt,acao,miniatura)=>h('article',{},miniatura&&miniaturaCompra(miniatura),h('strong',{},titulo),h('small',{},txt),acao&&h('div',{class:'jogo-acoes'},acao));
const p=txt=>h('p',{class:'jogo-texto'},txt);

function material(jogo,s,tipo,tabela,titulo) {
  return section(titulo,grid(...Object.entries(tabela).map(([id,d])=>{
    const f=s.farmacia;
    const tem=tipo!=='insumos'&&f[tipo][id];
    const preco=tipo==='insumos'?custoOperacionalSetor(s,'farmacia',d.preco):d.preco;
    const texto=d.descricao??(tipo==='insumos'?f.insumos[id]+' no estoque · pacote com '+d.qtd:'Decoração para a construção 3D');
    return item(d.nome,texto,button(tem?'Instalado':(tipo==='insumos'?'Comprar':'Instalar')+' · '+money(preco),
      ()=>jogo.acao(()=>comprarFarmacia(s,tipo,id),'Esta compra não está disponível.'),'farmacia-'+id,tem||s.caixa<preco),idFarmaciaMiniatura(tipo,id));
  })));
}
function postos(jogo,s) {
  const c=capacidadeFarmacia(s);
  const falta=c.faltam.map(id=>EQUIPAMENTOS_FARMACIA[id].nome);
  return grid(item('Postos de observação',
    c.instaladas+' de '+c.maximo+' postos disponíveis. Cada posto adiciona uma demonstração em paralelo.'),
    c.instaladas>=c.maximo?item('Capacidade máxima','Todos os casos do acervo podem ser exibidos ao mesmo tempo, se houver materiais.'):
    item('Adicionar um posto',
      falta.length?'Antes, instale: '+falta.join(', ')+'.':'Aumenta permanentemente a capacidade da maquete.',
      button('Instalar posto · '+money(c.preco),()=>jogo.acao(()=>comprarPostoFarmacia(s),
        'Confira o saldo e os equipamentos necessários.'),'farmacia-posto-adicional',!c.pode)));
}
function exposicao(jogo,s) {
  const f=s.farmacia,ativos=casosAtivosFarmacia(s);
  const sel=Object.hasOwn(CASOS_FARMACIA,jogo.casoFarmacia)?jogo.casoFarmacia:ativos[0]?.id??'penicilinas';
  const l=f.lotes[sel]??{},plano=planejamentoFarmacia(s,sel);
  const focar=id=>{jogo.casoFarmacia=id;jogo.render();jogo.focar('acervo-farmacia');};
  const [nome,grupo,,resumo]=CASOS_FARMACIA[sel];
  const faltam=plano.equipamentos.map(k=>EQUIPAMENTOS_FARMACIA[k].nome);
  const faltamInsumos=plano.insumos.map(k=>INSUMOS_FARMACIA[k].nome.toLowerCase());
  const categorias=[...new Set(Object.values(CASOS_FARMACIA).map(c=>c[1]))];
  const opcoes=h('select',{id:'acervo-farmacia',name:'caso-farmacia',autocomplete:'off',
    'data-jogo-foco':'acervo-farmacia',onchange:e=>{jogo.casoFarmacia=e.target.value;jogo.render();jogo.focar('acervo-farmacia');}},
    ...categorias.map(g=>h('optgroup',{label:g},...Object.entries(CASOS_FARMACIA).filter(([,c])=>c[1]===g)
      .map(([k,c])=>h('option',{value:k,selected:k===sel},c[0]+(f.casos[k]?' ✓':''))))));
  const filaCheia=plano.motivo==='fila';
  const status=l=>({fila:'Na fila',observacao:'Em observação',qualidade:'Pronto para conferir'}[l.fase]);
  let atividade;
  if(l.fase==='fila')atividade=p('Os materiais deste caso já foram separados. Ele começa quando uma vaga se liberar.');
  else if(l.fase==='observacao') atividade=p('Animação da maquete em andamento. Feche a gestão para o relógio do jogo avançar e volte para conferir o caso.');
  else if(l.fase==='qualidade') atividade=h('div',{class:'jogo-pilha'},
    p('Controle didático: o que é o produto de interesse neste caso?'),
    h('div',{class:'jogo-acoes'},...Object.entries(MODOS_FARMACIA).map(([id,txt])=>button(txt,
      ()=>jogo.acao(()=>encerrarCasoFarmacia(s,id,sel),'Ainda não. Releia o cartão e diferencie quem produz do que vai para o produto final.'),'conferir-'+id))));
  else atividade=h('div',{class:'jogo-pilha'},
    faltam.length?p('Instale: '+faltam.join(', ')+'.'):null,
    faltamInsumos.length?p('Reponha: '+faltamInsumos.join(', ')+'.'):null,
    h('div',{class:'jogo-acoes'},button(plano.ocupadas>=plano.vagas?'Colocar na fila':'Iniciar demonstração',()=>jogo.acao(()=>iniciarCasoFarmacia(s,sel),
      'Confira equipamentos e insumos da farmácia.'),'iniciar-caso-farmacia',!plano.pode)));
  return section('Acervo e demonstrações',h('div',{class:'jogo-filtros'},h('label',{for:'acervo-farmacia'},'Escolher caso',opcoes)),
    grid(item(nome,resumo,null,idFarmaciaMiniatura('caso',sel)),item('Categoria',grupo),item('Casos conferidos',Object.values(f.casos).filter(Boolean).length+' de '+Object.keys(CASOS_FARMACIA).length)),
    filaCheia&&p('Finalize uma das conferências antes de adicionar outro caso.'),
    atividade,h('h4',{},'Demonstrações e fila'),
    p(plano.ocupadas+' de '+plano.vagas+' espaços de observação ocupados.'),postos(jogo,s),
    ativos.length?grid(...ativos.map(j=>item(CASOS_FARMACIA[j.id][0],status(j),
      button(j.fase==='qualidade'?'Conferir este caso':'Ver este caso',()=>focar(j.id),'ver-'+j.id,false,sel===j.id)))):
      p('Nenhum caso ativo.'),
    h('details',{},h('summary',{},'Referências e leituras'),
      h('ul',{},...[
        ['História da insulina recombinante · FDA','https://www.fda.gov/about-fda/fda-history-exhibits/100-years-insulin'],
        ['Definição consensual de probiótico · ISAPP','https://isappscience.org/wp-content/uploads/2018/11/hill-ISAPP-consensus-panel-probiotic-definition-141.pdf'],
        ['Fungos como biofábricas · Profissão Biotec','https://profissaobiotec.com.br/fungos-filamentosos-biofabricas-em-biotecnologia/'],
        ['História da penicilina · Afya','https://educacaomedica.afya.com.br/blog/penicilina'],
      ].map(([txt,url])=>h('li',{},h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},txt))))));
}
function balcaoSimulado(jogo,s) {
  const ids=Object.keys(CASOS_FARMACIA);
  const escolhido=Object.hasOwn(CASOS_FARMACIA,jogo.itemBalcaoFarmacia)?jogo.itemBalcaoFarmacia:ids[0];
  const opcoes=h('select',{id:'farmacia-leitor-item',name:'farmacia-leitor-item','data-jogo-foco':'farmacia-leitor-item',
    onchange:e=>{jogo.itemBalcaoFarmacia=e.target.value;saida.textContent='Pronto para ler uma embalagem.';}},
    ...ids.map(id=>h('option',{value:id,selected:id===escolhido},CASOS_FARMACIA[id][0])));
  const saida=h('p',{class:'jogo-texto',role:'status'},'Pronto para ler uma embalagem.');
  const ler=()=>{
    const id=opcoes.value,caso=CASOS_FARMACIA[id];
    if(!caso)return;
    const n=String(ids.indexOf(id)+1).padStart(2,'0');
    saida.textContent='Etiqueta educativa FAR-'+n+' · '+caso[0]+' · '+(s.farmacia.casos[id]?'Caso conferido':'Em exposição');
  };
  return section([icone('register',18),' Caixa de exposição'],p('Simule a leitura de uma embalagem da galeria. O caixa não realiza venda, não movimenta dinheiro e não dispensa medicamentos.'),
    h('div',{class:'jogo-form'},h('label',{for:opcoes.id},'Embalagem simulada',opcoes),
      button([icone('search',15),' Ler etiqueta'],ler,'farmacia-ler-etiqueta'),
      button([icone('book',15),' Abrir no acervo'],()=>{
        jogo.casoFarmacia=opcoes.value;jogo.abaFarmacia='acervo';jogo.render();jogo.focar('acervo-farmacia');
      },'farmacia-caixa-acervo')),
    h('div',{class:'jogo-miniatura-caixa-farmacia'},miniaturaCompra(idFarmaciaMiniatura('balcao','caixa'))),saida);
}
export function painelFarmacia(jogo,s) {
  const aba=jogo.abaFarmacia??'acervo';
  const rotina=s.operacaoNovos?.farmacia;
  const conferidos=rotina?.exposicao?.map(id=>CASOS_FARMACIA[id]?.[0]).filter(Boolean)??[];
  const materiais=Object.entries(rotina?.inventario?.suprimentos??{})
    .filter(([id])=>Object.hasOwn(INSUMOS_FARMACIA,id))
    .map(([id,n])=>INSUMOS_FARMACIA[id].nome+': '+n).join(' · ');
  const alternar=id=>{jogo.abaFarmacia=id;jogo.render();jogo.focar('farmacia-aba-'+id);};
  return h('div',{class:'jogo-pilha'},section('Farmácia de biotecnologia',
    p('Compare substâncias de origem microbiana, proteínas recombinantes e probióticos vivos. É um espaço didático: sem fabricação real, dispensação, doses ou indicação terapêutica.'),
    h('div',{class:'jogo-acoes'},button('Visitar farmácia em 3D',()=>jogo.visitar('farmacia'),'visitar-farmacia')),
    materiais&&p('Último inventário da equipe: '+materiais+'.'),
    conferidos.length>0&&p('Acervo organizado pela equipe: '+conferidos.join(', ')+'.')),
    h('div',{class:'jogo-compras-tabs',role:'group','aria-label':'Áreas da farmácia'},
      ...[['acervo','Acervo'],['balcao','Caixa de exposição'],['equipamentos','Equipamentos'],['insumos','Insumos'],['decoracoes','Decoração']]
        .map(([id,txt])=>button(txt,()=>alternar(id),'farmacia-aba-'+id,false,id===aba))),
    aba==='balcao'?balcaoSimulado(jogo,s):
    aba==='equipamentos'?material(jogo,s,aba,EQUIPAMENTOS_FARMACIA,'Equipamentos didáticos'):
    aba==='insumos'?material(jogo,s,aba,INSUMOS_FARMACIA,'Materiais da demonstração'):
    aba==='decoracoes'?material(jogo,s,aba,DECORACOES_FARMACIA,'Decorar farmácia'):exposicao(jogo,s));
}

