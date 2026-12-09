import { h } from './dom.js';
import { icone } from './icones.js';
import { DOCUMENTOS } from '../sim/biblioteca_catalogo.js';
import { buscarBiblioteca,categoriaBiblioteca,CATEGORIAS_BIBLIOTECA,criarIndiceBiblioteca,
  FONTES_BIBLIOTECA,LOCAIS_BIBLIOTECA,partesComDestaque,sugerirBuscaBiblioteca,textoBiblioteca,tipoFonteBiblioteca } from '../sim/biblioteca_busca.js';

const vistos=new WeakMap();
let indice, contador=0;
const nomeFiltro=id=>CATEGORIAS_BIBLIOTECA[id]?.nome??'Toda a biblioteca';
const navegacao=[
  ['computador','Toda a biblioteca','search'],
  ...Object.entries(CATEGORIAS_BIBLIOTECA).map(([id,c])=>[id,c.nome,c.icone]),
];
const exemplos={
  computador:['fermentação','qvevri','etimologia','"teor alcoólico"'],
  conceitos:['fermentação','açúcares','pH','cultura'],
  tecnicas:['qvevri','kimjang','cachaça','Jiahu'],
  laboratorio:['°Brix','Sørensen','Beckman','densidade'],
  documentos:['norma','fonte','apostila','segurança'],
};
const button=(rotulo,fn,attrs={})=>h('button',{type:'button',onclick:fn,...attrs},rotulo);
const marca=(t,ms)=>partesComDestaque(String(t??''),ms).map(p=>p.marcado?h('mark',{},p.texto):p.texto);
function hrefFonte(url) {
  try {const ref=new URL(url);return ref.protocol==='https:'||ref.protocol==='http:'?ref.href:null;}catch{return null;}
}
function paragrafoBiblioteca(t,ms) {
  return textoBiblioteca(t).split(/\n+/u).map(s=>s.trim()).filter(Boolean).map(s=>h('p',{},marca(s,ms)));
}
function tabelaBiblioteca(t,ms,titulo) {
  if(!Array.isArray(t?.cabecalho)||!Array.isArray(t?.linhas)||!t.cabecalho.length)return null;
  return h('div',{class:'bib-tabela-janela',tabindex:0,role:'region','aria-label':'Tabela: '+(t.titulo??titulo)},
    h('table',{},h('caption',{},t.titulo??titulo),
      h('thead',{},h('tr',{},...t.cabecalho.map(v=>h('th',{scope:'col'},marca(v,ms))))),
      h('tbody',{},...t.linhas.filter(Array.isArray).map(l=>h('tr',{},
        ...t.cabecalho.map((_,i)=>h(i===0?'th':'td',i===0?{scope:'row'}:{},marca(l[i]??'',ms))))))));
}
function fontesBiblioteca(fontes) {
  if(!Array.isArray(fontes)||!fontes.length)return null;
  const itens=fontes.filter(Boolean).map(f=>{
    const titulo=typeof f==='string'?f:f.nome??f.titulo??f.url;
    const url=typeof f==='object'?hrefFonte(f.url):null;
    const meta=typeof f==='object'?[FONTES_BIBLIOTECA[tipoFonteBiblioteca(f)],f.ano,f.detalhe??f.descricao].filter(Boolean).join(' · '):'';
    return titulo?h('li',{},url?h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},titulo):titulo,
      meta&&h('small',{},meta)):null;
  }).filter(Boolean);
  return itens.length?h('section',{class:'bib-fontes'},h('h4',{},'Fontes e leituras'),h('ul',{},itens)):null;
}

export function painelBiblioteca(jogo,prateleira='computador',{artigoId}={}) {
  const chave=categoriaBiblioteca(prateleira)??'computador';
  const mock={escopos:{},recentes:[]};
  if(jogo&&!vistos.has(jogo))vistos.set(jogo,mock);
  const sessao=jogo?vistos.get(jogo):mock;
  const estado=sessao.escopos[chave]??={q:'',filtro:chave==='computador'?null:chave,local:null,fonte:null,lido:null,secao:null,quantidade:16};
  const reduzirMovimento=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  indice??=criarIndiceBiblioteca(DOCUMENTOS);
  const uid='bib-'+ ++contador, inicioDocumento=uid+'-doc';
  let timer, consultaAnterior=null, ultimoFoco=estado.origemLista??null;
  const historico=estado.historico??=[];
  const raiz=h('section',{class:'bib-painel','aria-label':'Biblioteca da fazenda'});
  const resultado=h('div',{class:'bib-resultados',id:uid+'-listas'});
  const leitor=h('div',{class:'bib-leitor',hidden:true});
  const pagina=h('div',{class:'bib-pagina'});
  const resumo=h('span',{class:'bib-resumo',role:'status','aria-live':'polite'});
  const entrada=h('input',{type:'search',name:'q',id:uid+'-busca',value:estado.q,maxlength:170,
    placeholder:'Busque por tema, palavra ou “frase exata”',autocomplete:'off',spellcheck:'false',
    'aria-label':'Buscar na biblioteca', 'aria-controls':resultado.id,
    oninput:e=>{estado.q=e.target.value;estado.quantidade=16;clearTimeout(timer);timer=setTimeout(()=>{if(raiz.isConnected)mostrarLista();},140);}
  });
  const filtro=h('select',{id:uid+'-filtro',name:'prateleira',onchange:e=>selecionarPrateleira(e.target.value)},
    ...navegacao.map(([id,nome])=>h('option',{value:id,selected:id===(estado.filtro??'computador')},nome)));
  const limparBusca=button(icone('x',15),()=>{entrada.value='';estado.q='';estado.quantidade=16;mostrarLista();entrada.focus();},
    {class:'bib-limpar','aria-label':'Limpar busca',title:'Limpar busca'});
  const formulario=h('form',{class:'bib-busca',role:'search',onsubmit:e=>{
    e.preventDefault();clearTimeout(timer);estado.q=entrada.value;estado.quantidade=16;mostrarLista();
  }},h('div',{class:'bib-entrada'},icone('search',20),entrada,limparBusca),
    h('button',{type:'submit',class:'bt jogo-principal'},'Buscar'));
  const prateleiras=h('nav',{class:'bib-prateleiras','aria-label':'Prateleiras da biblioteca'});
  const botoes=new Map();
  for(const [id,nome,svg] of navegacao) {
    const b=button([icone(svg,18),h('span',{},nome)],()=>selecionarPrateleira(id),
      {class:'bib-prateleira','data-prateleira':id,'aria-pressed':String((estado.filtro??'computador')===id)});
    botoes.set(id,b);prateleiras.append(b);
  }
  function campoRefino(id,nome,opcoes) {
    const select=h('select',{id:uid+'-'+id,name:id,onchange:e=>{estado[id]=e.target.value||null;estado.quantidade=16;mostrarLista();}},
      h('option',{value:''},id==='local'?'Todos os locais':'Todas as fontes'),
      ...Object.entries(opcoes).map(([key,rotulo])=>h('option',{value:key,selected:estado[id]===key},rotulo)));
    return {select,rotulo:h('label',{for:select.id},nome,select)};
  }
  const lugar=campoRefino('local','Local do jogo',LOCAIS_BIBLIOTECA);
  const origem=campoRefino('fonte','Tipo de fonte',FONTES_BIBLIOTECA);
  const refinos=h('details',{class:'bib-refinos',open:!!(estado.local||estado.fonte)},
    h('summary',{},icone('sliders',15),'Refinar busca'),h('div',{class:'bib-refinos-campos'},lugar.rotulo,origem.rotulo));
  const controles=h('div',{class:'bib-filtros'},h('label',{for:filtro.id},'Prateleira',filtro),resumo,refinos);
  const voltarBtn=button([icone('arrowLeft',17),'Voltar aos resultados'],voltar,
    {class:'bt bib-voltar'});
  leitor.append(voltarBtn,pagina);
  const busca=h('div',{class:'bib-pesquisa'},formulario,prateleiras,controles,resultado);
  raiz.append(h('header',{class:'bib-topo'},h('span',{class:'bib-topo-icone'},icone('book',23)),
    h('div',{},h('h3',{},'Biblioteca da fazenda'),h('p',{},'Consulte conceitos, técnicas, análises e documentos.'))),busca,leitor);

  function selecionarPrateleira(id) {
    estado.filtro=categoriaBiblioteca(id);estado.quantidade=16;estado.lido=null;estado.secao=null;
    filtro.value=estado.filtro??'computador';
    for(const [k,b] of botoes)b.setAttribute('aria-pressed',String(k===(estado.filtro??'computador')));
    mostrarLista();
  }
  function limparFiltros() {
    estado.local=null;estado.fonte=null;lugar.select.value=origem.select.value='';
    selecionarPrateleira('computador');entrada.focus();
  }
  function pesquisar(q) {
    entrada.value=q;estado.q=q;estado.quantidade=16;mostrarLista();entrada.focus();
  }
  function mostrarLista() {
    estado.lido=null;estado.secao=null;historico.length=0;
    leitor.hidden=true;busca.hidden=false;
    limparBusca.hidden=!estado.q;
    const q=estado.q.trim(), assinatura=JSON.stringify([q,estado.filtro,estado.local,estado.fonte]);
    const refino={local:estado.local,fonte:estado.fonte};
    if(consultaAnterior?.assinatura!==assinatura)
      consultaAnterior={assinatura,achados:buscarBiblioteca(indice,q,estado.filtro,refino)};
    const achados=consultaAnterior.achados;
    resumo.textContent=achados.length+(achados.length===1?' documento':' documentos')+(q?' encontrado'+(achados.length===1?'':'s'):' disponíveis');
    const topo=q?null:h('div',{class:'bib-sugestoes'},
      h('span',{},'Experimente buscar'),
      ...(exemplos[estado.filtro??'computador']).map(s=>button(s,()=>{entrada.value=s;estado.q=s;estado.quantidade=16;mostrarLista();entrada.focus();},{class:'bib-chip'})));
    const recentes=!q&&sessao.recentes.length?h('aside',{class:'bib-recentes','aria-label':'Leituras recentes'},h('strong',{},'Leituras recentes'),
      ...sessao.recentes.map(d=>button(d.titulo,()=>abrir({doc:d,categoria:categoriaBiblioteca(d.categoria),marcas:[]}),{class:'bib-chip'}))):null;
    const lista=achados.length?h('ol',{class:'bib-lista'},
      ...achados.slice(0,estado.quantidade).map(a=>{
        const secao=a.doc.secoes?.[a.secao]?.titulo;
        return h('li',{},
          button([h('span',{class:'bib-resultado-meta'},icone(CATEGORIAS_BIBLIOTECA[a.categoria]?.icone??'book',15),
            nomeFiltro(a.categoria),secao&&h('span',{},' · '+secao)),
          a.locais?.length>0&&h('span',{class:'bib-locais'},icone('compass',14),a.locais.slice(0,3).map(x=>LOCAIS_BIBLIOTECA[x]).join(' · ')),
          h('strong',{class:'bib-resultado-titulo'},marca(a.doc.titulo,a.marcas)),
          a.trecho&&h('span',{class:'bib-trecho'},marca(a.trecho,a.marcas)),
          a.doc.tags?.length>0&&h('span',{class:'bib-etiquetas'},...a.doc.tags.slice(0,4).map(t=>h('small',{},marca(t,a.marcas)))),
          icone('chevRight',18,'bib-resultado-seta')],()=>abrir(a),{class:'bib-resultado',
            'data-doc':String(a.doc.id),'data-jogo-foco':'bib-doc-'+String(a.doc.id)}));
      })):h('div',{class:'bib-vazio'},
        h('strong',{},q?'Não encontrei essa busca':'Nenhum material com esses filtros'),
        h('p',{},q?'Teste uma palavra mais curta, retire as aspas ou amplie o local e a fonte.':'Troque de prateleira ou volte para o catálogo completo.'),
        h('div',{class:'bib-sugestoes'},...(q?sugerirBuscaBiblioteca(indice,q,estado.filtro,refino).map(v=>
          button(v,()=>pesquisar(v),{class:'bib-chip','aria-label':'Buscar por '+v})):[]),
          (estado.filtro||estado.local||estado.fonte)&&button('Remover filtros',limparFiltros,{class:'bt mini'}),
          q&&button('Limpar busca',()=>pesquisar(''),{class:'bt mini'})));
    const mais=achados.length>estado.quantidade?button('Mostrar mais resultados',()=>{
      const anterior=estado.quantidade;estado.quantidade+=16;mostrarLista();
      resultado.querySelectorAll('.bib-resultado')[anterior]?.focus({preventScroll:true});
    },{class:'bt bib-mais'}):null;
    resultado.replaceChildren(...[topo,recentes,lista,mais].filter(Boolean));
  }

  function voltar() {
    const anterior=historico.pop();
    if(anterior) {
      const item=indice.find(i=>i.doc.id===anterior.id);
      if(item){
        abrir({...item,...buscarBiblioteca([item],estado.q)[0],secao:anterior.secao},{focar:false,retorno:true});
        const vinculo=[...pagina.querySelectorAll('.bib-relacionado')].find(b=>b.dataset.destino===anterior.vinculo);
        (vinculo??voltarBtn).focus({preventScroll:false});return;
      }
    }
    mostrarLista();
    const botoesDoc=resultado.querySelectorAll('.bib-resultado');
    const alvo=[...botoesDoc].find(el=>el.dataset.doc===ultimoFoco);
    (alvo??entrada).focus({preventScroll:false});
  }
  function abrir(a,{focar=true,salto=false,retorno=false}={}) {
    const {doc}=a;
    if(salto&&estado.lido&&estado.lido!==doc.id) {
      historico.push({id:estado.lido,secao:estado.secao,vinculo:String(doc.id)});
      if(historico.length>12)historico.shift();
    } else if(!retorno&&focar){ultimoFoco=String(doc.id);estado.origemLista=ultimoFoco;}
    estado.lido=doc.id;estado.secao=a.secao??null;
    voltarBtn.replaceChildren(icone('arrowLeft',17),document.createTextNode(historico.length?'Voltar à leitura anterior':'Voltar aos resultados'));
    const marcas=a.marcas??[];
    sessao.recentes=[doc,...sessao.recentes.filter(d=>d.id!==doc.id)].slice(0,4);
    const secoes=Array.isArray(doc.secoes)?doc.secoes:[];
    const primeiroContexto=secoes.findIndex(sec=>sec.contexto);
    const acessoContexto=primeiroContexto<0?null:button('Origem, nomes e cultura',()=>{
      const alvo=pagina.querySelector('#'+uid+'-s'+primeiroContexto);
      alvo?.focus({preventScroll:true});
      alvo?.scrollIntoView({block:'start',behavior:reduzirMovimento()?'instant':'smooth'});
    },{class:'bib-chip bib-contexto-atalho'});
    const titulo=h('h3',{tabindex:-1,id:inicioDocumento},marca(doc.titulo,marcas));
    const indiceLeitura=secoes.length>1?h('nav',{class:'bib-indice','aria-label':'Seções deste documento'},
      h('strong',{},'Neste documento'),...secoes.map((sec,i)=>button(sec.titulo??('Seção '+(i+1)),()=>{
        const secao=pagina.querySelector('#'+uid+'-s'+i);secao?.focus({preventScroll:true});secao?.scrollIntoView({block:'start',behavior:reduzirMovimento()?'instant':'smooth'});
      },{class:'bib-chip','data-encontrada':String(i===a.secao)}))):null;
    const desvios=(Array.isArray(doc.relacionados)?doc.relacionados:[]).map(r=>{
      const alvo=indice.find(i=>i.doc.id===(r?.id??r));
      return alvo&&alvo.doc.id!==doc.id?{alvo,nome:r?.titulo??alvo.doc.titulo}:null;
    }).filter(Boolean);
    const vinculos=desvios.length?h('nav',{class:'bib-relacionados','aria-label':'Leituras relacionadas'},
      h('h4',{},'Leituras relacionadas'),
      ...desvios.map(({alvo,nome})=>button([icone('book',15),nome,icone('arrowRight',15)],
        ()=>abrir({...alvo,...buscarBiblioteca([alvo],estado.q)[0]},{salto:true}),
        {class:'bib-relacionado','data-destino':String(alvo.doc.id)}))):null;
    pagina.replaceChildren(h('p',{class:'bib-resultado-meta'},icone(CATEGORIAS_BIBLIOTECA[a.categoria]?.icone??'book',16),nomeFiltro(a.categoria)),
      titulo,...(a.locais?.length?[h('p',{class:'bib-locais'},icone('compass',14),a.locais.map(x=>LOCAIS_BIBLIOTECA[x]).join(' · '))]:[]),
      ...paragrafoBiblioteca(doc.resumo,marcas),acessoContexto,...(indiceLeitura?[indiceLeitura]:[]),
      ...secoes.map((sec,i)=>h('section',{class:'bib-secao'+(sec.contexto?' bib-contexto-secao':''),tabindex:-1,id:uid+'-s'+i,'data-contexto':sec.contexto,'data-encontrada':String(i===a.secao)},
        h('h4',{},marca(sec.titulo??('Seção '+(i+1)),marcas)),...paragrafoBiblioteca(sec.texto,marcas),
        tabelaBiblioteca(sec.tabela,marcas,sec.titulo??'Dados'))),
      ...[vinculos,fontesBiblioteca(doc.fontes)].filter(Boolean));
    busca.hidden=true;leitor.hidden=false;
    if(focar){titulo.focus({preventScroll:true});voltarBtn.scrollIntoView({block:'nearest',behavior:reduzirMovimento()?'instant':'smooth'});}
  }
  raiz.addEventListener('keydown',e=>{
    if((e.key==='Escape'||e.altKey&&e.key==='ArrowLeft')&&!leitor.hidden){e.stopPropagation();e.preventDefault();voltar();return;}
    if(busca.hidden)return;
    const digitando=e.target?.matches?.('input, textarea, select, [contenteditable]');
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!digitando){
      e.preventDefault();e.stopPropagation();entrada.focus();
    } else if(e.key==='ArrowDown'&&e.target===entrada) {
      const primeiro=resultado.querySelector('.bib-resultado');
      if(primeiro){e.preventDefault();primeiro.focus();}
    }
  });
  const direto=typeof artigoId==='string'?indice.find(i=>i.doc.id===artigoId):null;
  const lido=estado.lido&&indice.find(i=>i.doc.id===estado.lido);
  if(direto) {
    historico.length=0;
    abrir(direto,{focar:false});
    queueMicrotask(()=>{if(raiz.isConnected)pagina.querySelector('#'+inicioDocumento)?.focus({preventScroll:true});});
  } else if(lido) {
    const destaques=buscarBiblioteca([lido],estado.q)[0];
    abrir(destaques??lido,{focar:false});
  } else mostrarLista();
  return raiz;
}
