// Índice da biblioteca do jogo: tudo local, sem requisições durante a busca.
export const CATEGORIAS_BIBLIOTECA={
  conceitos:{nome:'Conceitos',icone:'book'},
  tecnicas:{nome:'Técnicas e processos',icone:'factory'},
  laboratorio:{nome:'Laboratório',icone:'flask'},
  documentos:{nome:'Fontes e documentos',icone:'clipboard'},
};
export const LOCAIS_BIBLIOTECA={campo:'Campo e plantações',estufa:'Estufa',laboratorio:'Laboratório',cantina:'Cantina e bebidas',
  adega:'Adega',fabrica:'Fábrica de alimentos',farmacia:'Farmácia didática',mercado:'Loja e praça'};
export const FONTES_BIBLIOTECA={institucional:'Órgão público ou norma',pesquisa:'Universidade ou pesquisa',
  tecnica:'Fabricante ou manual técnico',outra:'Outra fonte externa',interna:'Material didático do jogo'};
const localPorPalavras={
  campo:/\b(campo|solo|plantacao|colheita|cultivar|pragas|hidrogel|irrigacao|agricultur\w*)\b/u,
  estufa:/\b(estufa|hidroponia|aeroponia|npk|solucao nutritiva|cultivo protegido)\b/u,
  laboratorio:/\b(laboratorio|ensaio|brix|ph|densidade|cromatografia|picnomet\w*|refratomet\w*|titulacao|abvaluer|acidez|alcoolometria|graduacao alcoolica)\b/u,
  cantina:/\b(cantina|destil\w*|cerveja|cachaca|vinho|whisk\w*|uisque|vodca|gim|beterraba|refrigerante|gaseific\w*|mosto|brassagem|engarraf\w*|envase|herbal|fermento de bebida)\b/u,
  adega:/\b(adega|barril|barris|envelheci\w*|envelhecer|maturacao|carvalho)\b/u,
  fabrica:/\b(fabrica|iogurte|queijo|kefir|pao|picles|chucrute|lacte\w*|pasteur\w*|conservas|compota)\b/u,
  farmacia:/\b(farmacia|farmaceutic\w*|vitamina|biodisponibilidade)\b/u,
  mercado:/\b(mercado|loja|praca|degustacao|preco|exposicao|prateleira de venda)\b/u,
};
const hostDaFonte=url=>{try{return new URL(url).hostname.toLowerCase();}catch{return '';}};
export function tipoFonteBiblioteca(fonte) {
  const declarado=normalizarBusca(fonte?.tipo??'');const nome=normalizarBusca(fonte?.nome??fonte?.titulo??fonte);
  const host=hostDaFonte(fonte?.url);
  if(declarado){
    if(/univers|pesquis|cientific|artigo/.test(declarado))return 'pesquisa';
    if(/tecnic|fabric|manual|ficha/.test(declarado))return 'tecnica';
    if(/norma|gov|institucion|legislac|oficial/.test(declarado))return 'institucional';
    if(/intern|jogo|didatic/.test(declarado))return 'interna';
  }
  if(/(^|\.)ncbi\.nlm\.nih\.gov$|(^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/u.test(host))return 'pesquisa';
  if(/\.gov(\.[a-z]{2})?$|\.jus\.br$|(^|\.)oiv\.int$|(^|\.)fao\.org$|(^|\.)who\.int$|(^|\.)embrapa\.br$/u.test(host))return 'institucional';
  if(/\.edu(\.[a-z]{2})?$|(^|\.)scielo\.br$|(^|\.)doi\.org$|(^|\.)library\.wiley\.com$|(^|\.)ncbi\.nlm\.nih\.gov$/u.test(host)||
    /\b(universidade|university|scielo|dissertacao|periodico|revista cientifica)\b/u.test(nome))return 'pesquisa';
  if(/(fermentis|lallemandwine|anton-paar|atago|nowacreations|novozymes|merck)\./u.test(host)||
    /\b(manual|fabricante|ficha tecnica)\b/u.test(nome))return 'tecnica';
  if(!host&&/\b(mapa|anvisa|embrapa|oiv|inmetro|ministro|ministerio)\b/u.test(nome))return 'institucional';
  return host?'outra':'interna';
}
function lugaresDocumento(d) {
  const declarados=[d.local,...(Array.isArray(d.locais)?d.locais:[]),...(Array.isArray(d.setores)?d.setores:[])].filter(Boolean);
  const contexto=normalizarBusca(declarados.length?declarados.join(' '):[d.titulo,...(d.tags??[])].join(' '));
  return Object.keys(LOCAIS_BIBLIOTECA).filter(id=>localPorPalavras[id].test(contexto));
}
function tipoFiltro(v,list){return Object.hasOwn(list,v)?v:null;}

const VAZIAS=new Set(['a','o','as','os','e','um','uma','de','da','das','do','dos','em','na','no','para','por','com','como','que','qual','quais','onde','sobre','eu','quero','preciso','encontro','informacoes','informacao','entender','saber']);
const SINONIMOS=[
  ['brix','solidos soluveis','refratometria','refratometro'],
  ['densidade','densimetro','picnometro','picnometria'],
  ['fermentacao lactica','fermentacao latica'],
  ['epi','epis','equipamento de protecao individual','equipamentos de protecao individual'],
  ['epc','epcs','equipamento de protecao coletiva','equipamentos de protecao coletiva'],
  ['higiene','higienizacao','sanitizacao','limpeza'],
  ['graduacao alcoolica','teor alcoolico','abv'],
  ['envasar','envase','engarrafar','engarrafamento'],
  ['amadurecimento','maturacao','envelhecimento','adega'],
  ['ufc','unidades formadoras de colonias'],
];
export const normalizarBusca=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const palavras=t=>normalizarBusca(t).split(' ').filter(Boolean);
const radical=w=>{
  if(w.length===4&&/^(epis|epcs)$/u.test(w))return w.slice(0,-1);
  if(w.length>5&&w.endsWith('oes'))return w.slice(0,-3)+'ao';
  if(w.length>5&&w.endsWith('ais'))return w.slice(0,-3)+'al';
  if(w.length>6&&w.endsWith('mente'))return w.slice(0,-5);
  if(w.length>4&&w.endsWith('s'))return w.slice(0,-1);
  return w;
};
function quase(a,b) {
  if(a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length) {
    const dif=[];for(let i=0;i<a.length&&dif.length<3;i++)if(a[i]!==b[i])dif.push(i);
    return dif.length===1||dif.length===2&&dif[1]===dif[0]+1&&a[dif[0]]===b[dif[1]]&&a[dif[1]]===b[dif[0]];
  }
  const curto=a.length<b.length?a:b,longo=a.length<b.length?b:a;
  let i=0;while(i<curto.length&&curto[i]===longo[i])i++;
  return curto.slice(i)===longo.slice(i+1);
}
const fraseInteira=(texto,v)=>(' '+texto+' ').includes(' '+v+' ');
export function categoriaBiblioteca(v) {
  const c=normalizarBusca(v);
  if(c==='todas'||c==='computador'||!c)return null;
  if(/conceit|fundament|teoria/.test(c))return 'conceitos';
  if(/tecnic|process|produc|procediment|oficina|pratic/.test(c))return 'tecnicas';
  if(/laborat|analis|ensaio/.test(c))return 'laboratorio';
  if(/document|referenc|fonte|norma|material|apostila/.test(c))return 'documentos';
  return null;
}
export function interpretarBusca(q) {
  const original=String(q??'').slice(0,170).replace(/\bn\s*[.\-–]\s*p\s*[.\-–]\s*k\b/giu,'NPK');
  const frases=[], soltas=[];
  for(const f of original.matchAll(/["“”]([^"“”]+)["“”]|([^"“”\s]+)/gu)) {
    if(f[1]){const p=normalizarBusca(f[1]);if(p)frases.push(p);}
    else soltas.push(...palavras(f[2]));
  }
  const w=soltas.filter(p=>!VAZIAS.has(p));
  return {frases:[...new Set(frases)], termos:[...new Set(w.length?w:frases.length?[]:soltas)].slice(0,12)};
}
export function textoBiblioteca(v) {
  if(typeof v==='string')return v;
  if(Array.isArray(v))return v.map(textoBiblioteca).filter(Boolean).join('\n');
  if(v&&typeof v==='object')return textoBiblioteca(v.texto??v.conteudo??'');
  return '';
}
function textoTabela(t) {
  if(!t)return '';
  return [...(t.cabecalho??[]),...(t.linhas??[]).flat()].map(v=>String(v??'')).join(' · ');
}
const campo=(original,peso)=>({original,normal:normalizarBusca(original),tokens:[...new Set(palavras(original))],peso});

export function criarIndiceBiblioteca(docs) {
  return (Array.isArray(docs)?docs:[]).filter(d=>d?.id&&d.titulo).map(d=>{
    const secoes=Array.isArray(d.secoes)?d.secoes:[];
    const blocos=secoes.flatMap((sec,i)=>{
      const texto=textoBiblioteca(sec.texto);
      return [{...campo(sec.titulo??'',16),secao:i,tipo:'secao'},{...campo(texto,5),secao:i,tipo:'texto'},
        {...campo(textoTabela(sec.tabela),4),secao:i,tipo:'tabela'}];
    });
    const tags=Array.isArray(d.tags)?d.tags:[];
    const categoria=categoriaBiblioteca(d.categoria)??'documentos';
    const campos=[{...campo(d.titulo,46),tipo:'titulo'}, {...campo(d.resumo??'',15),tipo:'resumo'},
      {...campo([...tags,CATEGORIAS_BIBLIOTECA[categoria].nome].join(' '),21),tipo:'tags'},...blocos];
    const fontes=Array.isArray(d.fontes)?d.fontes.filter(Boolean):[];
    const tiposFonte=[...new Set(fontes.length?fontes.map(tipoFonteBiblioteca):['interna'])];
    for(const f of fontes)campos.push({...campo([f?.nome??f?.titulo??f,f?.ano,hostDaFonte(f?.url)].filter(Boolean).join(' '),11),tipo:'fonte'});
    return {doc:d,categoria,campos,locais:lugaresDocumento(d),tiposFonte};
  });
}
function expandir(v){
  if(v.length<3)return [];
  return SINONIMOS.find(g=>g.includes(v))?.filter(w=>w!==v)??[];
}
function achar(c,termo,exato) {
  if(fraseInteira(c.normal,termo))return {pontos:c.peso,marca:termo};
  if(exato)return null;
  if(termo==='ep') {
    const ep=c.tokens.find(w=>/^(epi|epis|epc|epcs)$/u.test(w))??
      ['equipamento de protecao individual','equipamentos de protecao individual',
       'equipamento de protecao coletiva','equipamentos de protecao coletiva'].find(p=>fraseInteira(c.normal,p));
    if(ep)return {pontos:c.peso*.70,marca:ep};
  }
  const r=radical(termo);
  const parecido=c.tokens.find(v=>v.length>=3&&radical(v)===r);
  if(parecido)return {pontos:c.peso*.82,marca:parecido};
  const sinonimo=expandir(termo).find(w=>fraseInteira(c.normal,w));
  if(sinonimo)return {pontos:c.peso*.62,marca:sinonimo};
  const prefixo=termo.length>=4&&c.tokens.find(v=>v.startsWith(termo)&&v.length-termo.length<=5);
  if(prefixo)return {pontos:c.peso*.48,marca:prefixo};
  const corretor=c.tokens.find(v=>quase(termo,v));
  return corretor?{pontos:c.peso*.31,marca:corretor}:null;
}
function mapaNormal(texto){
  let normal='';const mapa=[];let i=0;
  for(const ch of String(texto)) {
    const v=ch.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    const val=/[\p{L}\p{N}]/u.test(v)?v:' ';
    if(val.trim()||normal&&!normal.endsWith(' '))for(let j=0;j<val.length;j++){normal+=val[j];mapa.push([i,i+ch.length]);}
    i+=ch.length;
  }
  return {normal,mapa};
}
export function partesComDestaque(texto,marcas=[]) {
  const {normal,mapa}=mapaNormal(texto);
  const intervalos=[];
  for(const marca of [...new Set(marcas.map(normalizarBusca))].filter(Boolean)){
    let de=0;
    while(de<normal.length){
      const i=normal.indexOf(marca,de);if(i<0)break;
      const fim=i+marca.length;de=fim;
      if((i===0||normal[i-1]===' ')&&(fim===normal.length||normal[fim]===' ')&&mapa[i]&&mapa[fim-1])
        intervalos.push([mapa[i][0],mapa[fim-1][1]]);
    }
  }
  intervalos.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
  const finais=[];
  for(const r of intervalos){const p=finais.at(-1);if(p&&r[0]<=p[1])p[1]=Math.max(p[1],r[1]);else finais.push(r);}
  const partes=[];let de=0;
  for(const [i,fim] of finais){if(i>de)partes.push({texto:texto.slice(de,i),marcado:false});
    partes.push({texto:texto.slice(i,fim),marcado:true});de=fim;}
  if(de<texto.length)partes.push({texto:texto.slice(de),marcado:false});
  return partes;
}
function recortar(original,marcas) {
  const texto=String(original??'').replace(/\s+/gu,' ').trim();
  if(texto.length<=220)return texto;
  let centro=0;for(const p of partesComDestaque(texto,marcas)){if(p.marcado)break;centro+=p.texto.length;}
  if(centro===texto.length)centro=0;
  let inicio=Math.max(0,centro-64),fim=Math.min(inicio+208,texto.length);
  if(inicio){const espaco=texto.indexOf(' ',inicio);if(espaco>=0&&espaco<centro)inicio=espaco+1;}
  if(fim<texto.length){const espaco=texto.lastIndexOf(' ',fim);if(espaco>inicio+100)fim=espaco;}
  return (inicio?'… ':'')+texto.slice(inicio,fim).trim()+(fim<texto.length?' …':'');
}

export function buscarBiblioteca(indice,q='',prateleira=null,{local,fonte}={}) {
  const {frases,termos}=interpretarBusca(q);
  const consultas=[...frases.map(v=>[v,true]),...termos.map(v=>[v,false])];
  const filtro=categoriaBiblioteca(prateleira), lugar=tipoFiltro(local,LOCAIS_BIBLIOTECA), origemFiltro=tipoFiltro(fonte,FONTES_BIBLIOTECA);
  const achados=[];
  for(const item of indice) {
    if(filtro&&item.categoria!==filtro||lugar&&!item.locais.includes(lugar)||origemFiltro&&!item.tiposFonte.includes(origemFiltro))continue;
    let score=0,falhou=false;const marcas=new Set(),secoes=new Map();
    for(const [v,exata] of consultas) {
      let melhor=0;
      for(const c of item.campos) {
        const achado=achar(c,v,exata);
        if(!achado)continue;
        melhor=Math.max(melhor,achado.pontos);
        marcas.add(achado.marca);
        if(c.secao!=null){const old=secoes.get(c.secao)??{pontos:0,corpo:0,texto:''};
          old.pontos+=achado.pontos;
          if((c.tipo==='texto'||c.tipo==='tabela')&&achado.pontos>=old.corpo){old.corpo=achado.pontos;old.texto=c.original;}
          secoes.set(c.secao,old);}
      }
      if(!melhor){falhou=true;break;}
      score+=melhor*(exata?1.5:1);
    }
    if(falhou)continue;
    if(termos.length>1&&fraseInteira(item.campos[0].normal,termos.join(' ')))score+=16;
    if(termos.length>0&&termos.every(v=>fraseInteira(item.campos[0].normal,v)))score+=10;
    const [secao,trecho]=[...secoes.entries()].sort((a,b)=>b[1].pontos-a[1].pontos)[0]??[];
    const origem=trecho?.texto||textoBiblioteca(item.doc.resumo)||textoBiblioteca(item.doc.secoes?.[secao??0]?.texto)||'';
    achados.push({doc:item.doc,categoria:item.categoria,locais:item.locais,tiposFonte:item.tiposFonte,score,secao,marcas:[...marcas],trecho:recortar(origem,[...marcas])});
  }
  return achados.sort((a,b)=>b.score-a.score||a.doc.titulo.localeCompare(b.doc.titulo,'pt-BR'));
}

export function sugerirBuscaBiblioteca(indice,query,prateleira,filtros) {
  const {termos,frases}=interpretarBusca(query), dicas=[];
  function incluir(v){
    const q=v.trim();
    if(!q||q===query.trim()||dicas.includes(q)||dicas.length>=4)return;
    if(buscarBiblioteca(indice,q,prateleira,filtros).length)dicas.push(q);
  }
  if(frases.length)incluir([...frases,...termos].join(' '));
  const vocabulário=[...new Set(indice.flatMap(d=>d.campos.filter(c=>c.tipo==='titulo'||c.tipo==='tags'||c.tipo==='secao').flatMap(c=>c.tokens)))];
  for(const t of termos) {
    const alternativas=vocabulário.filter(v=>quase(t,v)).sort((a,b)=>Math.abs(a.length-t.length)-Math.abs(b.length-t.length)||a.localeCompare(b,'pt-BR'));
    for(const v of alternativas.slice(0,3))incluir([...frases,...termos.map(p=>p===t?v:p)].join(' '));
  }
  if(termos.length>1)for(const t of [...termos].sort((a,b)=>b.length-a.length))incluir(t);
  return dicas.slice(0,4);
}
