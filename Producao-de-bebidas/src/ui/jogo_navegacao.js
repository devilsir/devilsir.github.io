import {h} from './dom.js';
import {icone} from './icones.js';
import {catalogoMenu} from './jogo_destinos.js';

const norm=v=>String(v??'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const parar=new Set(['a','o','as','os','um','uma','de','do','da','dos','das','no','na','nos','nas','em','para','por','com','e','como','eu','quero','onde','achar','encontrar','conseguir','posso','tem','vejo','veja','ve','ver','fica']);
const tokens=v=>norm(v).split(' ').filter(Boolean);
const semParar=palavras=>palavras.filter(p=>!parar.has(p));
const variantes={
  compra:'comprar',compro:'comprar',adquirir:'comprar',adquire:'comprar',adquirindo:'comprar',adquiram:'comprar',
  contratado:'contratar',contrato:'contratar',contratacao:'contratar',admissao:'contratar',admitir:'contratar',recrutar:'contratar',
  funcionarios:'funcionario',empregado:'funcionario',empregados:'funcionario',trabalhador:'funcionario',trabalhadores:'funcionario',colaborador:'funcionario',colaboradores:'funcionario',
  treinamento:'treinar',treino:'treinar',
  insumos:'insumo',equipamentos:'equipamento',graphics:'grafico',graficos:'grafico',grafica:'grafico',graficas:'grafico',
  performance:'desempenho',fps:'fps',lag:'travando',trava:'travando',travamento:'travando',
  armazem:'estoque',armazens:'estoque',armazenagem:'estoque',deposito:'estoque',
  computacional:'computador',npc:'npc',npcs:'npc',
  desligo:'desativar',desligar:'desativar',desliga:'desativar',desativo:'desativar',remover:'tirar',retiro:'tirar',
  limpo:'limpar',limpa:'limpar',higienizar:'limpar',higienizacao:'limpar',
  robozinhos:'robo',robozinho:'robo',aspirador:'robo',aspiradores:'robo',
  residuos:'lixo',residuo:'lixo',descartar:'descarte',jogar:'descarte',recolho:'recolher',
  montadora:'montagem',envasadora:'envase',envase:'envase',garrafas:'garrafa',fermentado:'fermentado',
  ornamento:'decoracao',ornamentos:'decoracao',enfeite:'decoracao',enfeites:'decoracao',sazonal:'sazonal',sazonais:'sazonal',
  biorreatores:'biorreator',picles:'picles',

};
const forma=v=>variantes[v]??(v.length>4&&v.endsWith('s')?v.slice(0,-1):v);
const frase=(texto,trecho)=>(' '+texto+' ').includes(' '+trecho+' ');
const index=new WeakMap();
const iniciais=['equipe:contratar','compras:equipamentos','compras:insumos','estrutura','graficos:desempenho','higiene:robos','higiene:casa','biblioteca','safras'];
function distUm(a,b) {
  if(a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){const i=[];for(let x=0;x<a.length;x++)if(a[x]!==b[x])i.push(x);
    return i.length===1||i.length===2&&i[0]+1===i[1]&&a[i[0]]===b[i[1]]&&a[i[1]]===b[i[0]];}
  const m=a.length<b.length?a:b,M=a.length>b.length?a:b;let p=0;while(p<m.length&&m[p]===M[p])p++;
  return m.slice(p)===M.slice(p+1);
}
function indiceMenu(grupos) {
  if(index.has(grupos))return index.get(grupos);
  const lista=catalogoMenu(grupos).map(item=>{
    const campos=[item.nome,item.termos,item.descricao,item.grupo.nome].map(x=>tokens(x));
    const aliases=item.frases.flatMap(x=>[norm(x),semParar(tokens(x)).map(forma).join(' ')]);
    return {item,campos,normalCampos:campos.map(f=>f.join(' ')),aliases};
  });
  index.set(grupos,lista);return lista;
}
function palavraScore(f,p) {
  if(f.includes(p))return 1;
  if(f.some(w=>forma(w)===forma(p)))return .90;
  if(p.length>=3&&f.some(w=>w.startsWith(p)))return .65;
  if(f.some(w=>distUm(p,w)))return .35;
  return 0;
}
export function localizarNoMenu(grupos,consulta,limite=7){
  const original=tokens(String(consulta??'').slice(0,112)), selecionadas=semParar(original);
  const palavras=[...new Set(selecionadas.length?selecionadas:original)],busca=palavras.join(' ');
  const exata=original.join(' '), normalBusca=palavras.map(forma).join(' ');
  const itens=[];
  for(const entrada of indiceMenu(grupos)) {
    const {item,campos,normalCampos,aliases}=entrada;
    if(!busca){if(iniciais.includes(item.chave))itens.push({...item,score:100-iniciais.indexOf(item.chave)});continue;}
    const tituloDireto=normalCampos[0]===exata||normalCampos[0]===busca;
    const ativacao=aliases.includes(exata)||aliases.includes(busca)||aliases.includes(normalBusca);
    const tituloFrase=frase(normalCampos[0],exata)||frase(normalCampos[0],busca);
    let score=(tituloDireto?170:ativacao?122:tituloFrase?36:frase(normalCampos[1],busca)&&palavras.length>1?13:0)+(item.bonus??0);
    let valido=true,fortes=0;
    for(const p of palavras) {
      const [a,b,c,d]=campos.map(f=>palavraScore(f,p));
      const ganho=Math.max(a*28,b*16,c*10,d*4);
      if(!ganho&&!ativacao){valido=false;break;}
      if(Math.max(a,b,c)>=.90)fortes++;score+=ganho;
    }
    if(valido){
      // Evita que a categoria genérica ganhe de uma ação específica em uma consulta longa.
      score+=fortes*2;
      if(!tituloDireto&&ativacao&&palavras.length===1&&item.chave==='graficos:desempenho')score+=28;
      itens.push({...item,score});
    }
  }
  const vistos=new Set();
  return itens.sort((a,b)=>b.score-a.score||a.nome.localeCompare(b.nome,'pt-BR')).filter(r=>{
    if(vistos.has(r.chave))return false;vistos.add(r.chave);return true;
  }).slice(0,Math.max(0,Math.min(20,Number(limite)||0)));
}

export function montarBuscaGerenciar(grupos,onSelect,{aoRenderizar}={}){
  const campo=h('input',{id:'gestao-destino-busca',name:'gestao-destino-busca',type:'search',autocomplete:'off',maxlength:112,
    placeholder:'Ex.: comprar robô, lixo, desligar Natal','aria-describedby':'gestao-destino-feedback','aria-controls':'gestao-destino-lista'});
  const lista=h('ul',{id:'gestao-destino-lista',class:'gestao-destinos'});
  const feedback=h('p',{id:'gestao-destino-feedback',class:'gestao-destino-feedback','aria-live':'polite'});
  const form=h('form',{class:'gestao-destino-form',role:'search',onsubmit:e=>{e.preventDefault();if(!e.isComposing)buttons[0]?.click();}},
    h('label',{for:'gestao-destino-busca'},'Buscar no gerenciamento'),campo,feedback,lista);
  const caixa=h('div',{id:'gestao-destino-caixa',class:'gestao-destino-caixa',hidden:true},form);
  const gatilho=h('button',{class:'bt mini gestao-destino-gatilho',type:'button','aria-expanded':'false','aria-controls':caixa.id,
    'data-jogo-foco':'buscar-gerenciar',onclick:()=>mostrar(caixa.hidden)},icone('search',16),'Buscar ações');
  const raiz=h('div',{class:'gestao-encontrar'},gatilho,caixa);
  let buttons=[];
  function mostrar(aberto){
    caixa.hidden=!aberto;
    gatilho.setAttribute('aria-expanded',String(aberto));
    if(aberto){atualizar();campo.focus();campo.select();}
    else gatilho.focus();
  }
  function atualizar(){
    const q=campo.value,items=localizarNoMenu(grupos,q);
    feedback.textContent=!q.trim()?'Atalhos úteis':items.length?
      items.length+(items.length===1?' resultado':' resultados'):'Não encontrei esse destino. Tente “comprar robô”, “lixeira” ou “desligar Natal”.';
    buttons=items.map(item=>{
      const {id,chave,nome,grupo,destino,descricao,miniatura}=item;
      return h('button',{class:'bt gestao-destino',type:'button','data-destino':id,'data-resultado':chave,
        onclick:()=>onSelect(id,destino,item)},
        h('span',{class:'gestao-nav-icone gestao-destino-visual','data-area':grupo.id},icone(grupo.icone,16),
          miniatura&&h('span',{class:'gestao-destino-miniatura','data-miniatura-menu':miniatura,'aria-hidden':'true'})),
        h('span',{class:'gestao-destino-texto'},h('strong',{},nome),
          h('small',{class:'gestao-destino-caminho'},grupo.nome+' › '+(grupo.abas.find(a=>a[0]===id)?.[1]??nome)),
          descricao&&h('small',{class:'gestao-destino-descricao'},descricao)));
    });
    lista.replaceChildren(...buttons.map(el=>h('li',{},el)));
    aoRenderizar?.(lista,items);
  }
  campo.addEventListener('input',atualizar);
  raiz.addEventListener('keydown',e=>{
    if(caixa.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();mostrar(false);return;}
    if((e.key!=='ArrowDown'&&e.key!=='ArrowUp')||!buttons.length||e.isComposing)return;
    const i=buttons.indexOf(document.activeElement),next=e.key==='ArrowDown'?i+1:i-1;
    if(e.target!==campo&&i<0)return;
    e.preventDefault();
    if(i<0&&next<0)buttons.at(-1).focus();else if(next<0||next>=buttons.length)campo.focus();else buttons[next].focus();
  });
  return raiz;
}
