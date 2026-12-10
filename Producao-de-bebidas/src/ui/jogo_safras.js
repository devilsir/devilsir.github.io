import {efeitosPerfil,CAMPOS_PERFIL} from './degustacao.js';
import {painelAjustesLote} from './jogo_ajustes_lote.js';
import {h,limpar,toast} from './dom.js';
import {BEBIDAS} from '../sim/catalogo_jogo.js';
import {LIMITE_SAFRAS_FILA} from '../sim/safras_programadas.js';
import * as embalagens from '../sim/vinho_perfis.js';
import * as vinicola from '../sim/vinicola.js';
const {ESCOLHAS_VINHO,perfilVinho}=embalagens;
const {receitaAtiva}=vinicola;
import {aceitaMadeira,BASES_MISTA,CULTURAS,LEVEDURAS,METODOS_CAFE,usaCultura,UVAS} from '../sim/receitas_jogo.js';

const etapas={fila:'Na fila',preparando:'Em preparo',fermentando:'Fermentação ou análise',paraAdega:'Aguardando barril',liberando:'Maturação',pronto:'Pronta para envase',engarrafado:'Engarrafada',encerrado:'Encerrada'};
let previaAtiva,amostraAtiva;
const num=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const label=(id,t,c)=>h('label',{for:id},t,c);
const caixa=(...c)=>h('section',{class:'jogo-card lote-card'},...c);
const emOutrasRotas={
  cerveja:{garrafa:'cerveja_longneck',fecho:'coroa',taca:'tulipa'},
  refrigerante:{garrafa:'refrigerante_pet',fecho:'rosca_pet',taca:'copo_alto'},
  cachaca:{garrafa:'cachaca_reta',fecho:'tampa_t',taca:'dose'},
  hidromel:{garrafa:'hidromel_esguia',fecho:'rosca_metal',taca:'calice'},
  uisque:{garrafa:'whisky_quadrada',fecho:'tampa_t',taca:'tumbler'},
  vodca:{garrafa:'vodca_alta',fecho:'rosca_metal',taca:'dose'},
  gim:{garrafa:'gim_botanica',fecho:'rosca_metal',taca:'copa_balao'},
  mista:{taca:'copo_alto'},cafe:{taca:'tumbler'},kombucha:{taca:'copo_alto'},
};
function ficha(s,bebida){
  const f=embalagens.perfilEmbalagem??embalagens.embalagemPadrao;
  return typeof f==='function'?f(bebida,bebida==='vinho'?s.perfil:undefined):perfilVinho(bebida==='vinho'?s.perfil:emOutrasRotas[bebida]);
}
function montarFormulario(jogo,s) {
  const bebida=h('select',{id:'safra-bebida',name:'bebida'},
    ...Object.entries(BEBIDAS).map(([id,d])=>h('option',{value:id,selected:id===s.produto},d.nome)));
  const nome=h('input',{id:'safra-nome',name:'nome',maxlength:42,placeholder:'Ex.: Colheita da Serra'});
  const receita=h('div',{class:'jogo-form'}), emb=h('div',{class:'jogo-form'}), dicas=h('p',{class:'jogo-texto lote-preview'});
  const vista=h('div',{class:'lote-vista',hidden:true});
  let versaoPrevia=0;
  const abrirPrevia=async()=>{
    const pedido=++versaoPrevia;
    const id=bebida.value,perfil=ficha(s,id);
    for(const k of ['garrafa','fecho','rotulo','taca','barril']) {
      const campo=emb.querySelector('[name="'+k+'"]')??receita.querySelector('[name="'+k+'"]');
      if(campo)perfil[k]=campo.value;
    }
    vista.hidden=false;
    const [{previa3D},{mostruarioVinho}]=await Promise.all([import('./previa_3d.js'),import('../estacoes/vinho_apresentacao.js')]);
    if(!vista.isConnected||pedido!==versaoPrevia)return;
    previaAtiva??=previa3D('Prévia da garrafa e do copo. Arraste ou use as setas para girar.',{alvo:.29,distancia:1.89,theta:Math.PI+.10});
    const tipos={cerveja:0xc18b2d,refrigerante:0xca612f,cachaca:0xddc897,hidromel:0xc88731,uisque:0xbd6f26,vodca:0xe0e7db,gim:0xc3d4c7,cafe:0x673d27};
    const tinta=id==='vinho'?vinicola.ESTILOS_VINICOLA[receita.querySelector('[name="estilo"]')?.value]?.cor:tipos[id];
    const anterior=amostraAtiva;
    amostraAtiva=mostruarioVinho(perfil,tinta??0x8b4259,s.nome,id,{nomeSafra:nome.value.trim(),safra:s.dia,estilo:id==='vinho'?receita.querySelector('[name="estilo"]')?.value:undefined});
    limpar(vista).append(previaAtiva.el);
    previaAtiva.mostrar(amostraAtiva);
    const geometria=new Set(), materiais=new Set();
    anterior?.traverse(o=>{if(o.isMesh){geometria.add(o.geometry);materiais.add(o.material);}});
    geometria.forEach(g=>g.dispose());
    materiais.forEach(m=>{m.map?.dispose();m.dispose();});
  };
  function carregar() {
    const b=bebida.value,r=receitaAtiva(s,b),p=ficha(s,b);
    limpar(receita);limpar(emb);limpar(dicas);
    if(!vista.hidden)abrirPrevia();
    const select=(k,n,opcoes,v,area)=>{const id='safra-'+k, c=h('select',{id,name:k},
      ...Object.entries(opcoes).map(([id,d])=>h('option',{value:id,selected:v===id},d.nome??d)));
      area.append(label(id,n,c));return c;};
    const numero=(k,n,min,max,v)=>{const id='safra-'+k;receita.append(label(id,n,h('input',{id,name:k,type:'number',min,max,step:1,required:true,value:v})));};
    if(b==='vinho'){
      select('estilo','Estilo de vinho',vinicola.ESTILOS_VINICOLA,s.tipo,receita);
      select('uva','Uva',UVAS,r.uva,receita);
    }
    if(usaCultura(b))select('levedura',b==='kombucha'?'Cultura':'Levedura',b==='kombucha'?CULTURAS:LEVEDURAS,r.levedura,receita);
    if(b==='cafe')select('metodo','Método',METODOS_CAFE,r.metodo,receita);
    if(b==='mista'){
      select('baseA','Primeira base',BASES_MISTA,r.baseA,receita);select('baseB','Segunda base',BASES_MISTA,r.baseB,receita);
      numero('proporcao','Proporção da primeira base (%)',10,90,r.proporcao);
    }
    if(usaCultura(b)||b==='mista')numero('dias',b==='mista'?'Descanso antes da análise (dias)':'Fermentação (dias)',b==='kombucha'?1:0,5,r.dias);
    if(aceitaMadeira(b)){select('barril','Maturação',ESCOLHAS_VINHO.barril,r.barril,receita);numero('idade','Dias em madeira',1,5,r.idade);}
    const cs=Object.entries({garrafa:'Garrafa',fecho:'Fecho',rotulo:'Rótulo',taca:'Taça ou copo'}).map(([k,n])=>{
      const tabela=embalagens.opcoesEmbalagem?.(b)?.[k]??ESCOLHAS_VINHO[k];
      return [k,select(k,n,tabela,p?.[k],emb),tabela];
    });
    function explicar(){
      const campo=k=>receita.querySelector('[name="'+k+'"]')?.value;
      const perfil={...p,...Object.fromEntries(cs.map(([k,c])=>[k,c.value])),barril:campo('barril')??p.barril};
      const fx=efeitosPerfil(b,campo('estilo'),perfil,Number(campo('idade')));
      const itens=cs.map(([id,c,t])=>h('span',{},(CAMPOS_PERFIL[id]??id)+': '+(t[c.value]?.nota??ESCOLHAS_VINHO[id]?.[c.value]?.nota??'')));
      if(campo('barril')) itens.unshift(h('span',{},ESCOLHAS_VINHO.barril[perfil.barril].nota+' '+fx.barril));
      limpar(dicas).append(...itens,h('span',{},fx.embalagem),h('span',{},fx.taca));
    }
    const garrafa=cs.find(([k])=>k==='garrafa')[1], fecho=cs.find(([k])=>k==='fecho')[1];
    const filtrarFechos=()=>{
      const anterior=fecho.value;
      const conjunto=embalagens.opcoesEmbalagem?.(b,{...p,garrafa:garrafa.value})?.fecho??ESCOLHAS_VINHO.fecho;
      limpar(fecho).append(...Object.entries(conjunto).map(([id,d])=>h('option',{value:id,selected:id===anterior},d.nome)));
      explicar();
      if(!vista.hidden)abrirPrevia();
    };
    garrafa.addEventListener('change',filtrarFechos);
    cs.filter(([k])=>k!=='garrafa').forEach(([,c])=>c.addEventListener('change',()=>{explicar();if(!vista.hidden)abrirPrevia();}));
    receita.onchange=()=>{explicar();if(!vista.hidden)abrirPrevia();};
    filtrarFechos();
  }
  bebida.addEventListener('change',carregar);
  const form=h('form',{class:'lote-form',onsubmit:e=>{
    e.preventDefault();
    const f=new FormData(e.currentTarget), id=bebida.value;
    const r={...receitaAtiva(s,id)};
    for(const k of ['uva','levedura','metodo','barril','baseA','baseB','dias','idade','proporcao'])if(f.has(k))r[k]=['dias','idade','proporcao'].includes(k)?Number(f.get(k)):f.get(k);
    if(id==='mista'&&r.baseA===r.baseB){toast('Escolha duas bebidas-base diferentes.');return;}
    const p={...ficha(s,id)};
    for(const k of ['garrafa','fecho','rotulo','taca'])if(f.has(k))p[k]=f.get(k);
    let ok=false;jogo.acao(()=>{ok=vinicola.programarSafra?.(s,id,{nome:nome.value,receita:r,perfil:p,copo:p.taca,estilo:f.get('estilo')??undefined});return !!ok;},'Não foi possível incluir a safra. Confira a capacidade da fila.');
    if(ok)toast('Safra programada sem alterar as outras receitas.');
  }},h('div',{class:'jogo-form'},label('safra-bebida','Bebida',bebida),label('safra-nome','Nome do lote (opcional)',nome)),
    receita,h('details',{class:'lote-embalagem'},h('summary',{},'Personalizar embalagem e apresentação desta safra'),emb,
      dicas,h('button',{type:'button',class:'bt mini',onclick:abrirPrevia,'data-jogo-foco':'previa-embalagem'},'Ver embalagem em 3D'),vista,h('p',{class:'jogo-texto'},'Acabamento afeta custo e apresentação no jogo. O copo afeta a experiência de servir, não a composição da bebida.')),
    h('button',{type:'submit',class:'bt jogo-principal',disabled:(s.safrasProgramadas?.fila.length??0)>=LIMITE_SAFRAS_FILA,
      'data-jogo-foco':'programar-safra'},'Programar esta safra'));
  carregar();
  return form;
}
export function painelSafras(jogo,s) {
 const lista=vinicola.listarSafras?.(s)??[];
 const contagem=lista.filter(l=>!['engarrafado','encerrado'].includes(l.etapa)).length;
 const nomeLote=l=>l.nome||l.nomeSafra||`Safra #${l.id}`;
 const fila=s.safrasProgramadas?.fila??[];
 const ativas=lista.filter(l=>!['engarrafado','encerrado'].includes(l.etapa)||l.etapas?.some(e=>!['engarrafado','encerrado'].includes(e)));
 const arquivo=lista.filter(l=>!ativas.includes(l)).sort((a,b)=>b.id-a.id).slice(0,18);
 const existentes=new Set(ativas.map(l=>l.bebida));
 const incluir=Object.keys(BEBIDAS).filter(id=>!existentes.has(id));
 const cabe=LIMITE_SAFRAS_FILA-fila.length>=incluir.length;
 const colocarTodas=()=>jogo.acao(()=>{
   if((s.safrasProgramadas?.fila.length??0)+incluir.length>LIMITE_SAFRAS_FILA)return false;
   const adicionadas=incluir.filter(id=>vinicola.programarSafra(s,id));
   if(adicionadas.length)toast(adicionadas.length+' bebidas adicionadas usando as receitas atuais.');
   return adicionadas.length>0;
 },'Não há espaço na fila para acrescentar todas as bebidas que faltam.');
 return h('div',{class:'jogo-pilha'},
  caixa(h('h3',{},'Criar safra independente'),
    h('p',{class:'jogo-texto'},'Programe bebidas diferentes ou versões da mesma bebida. Cada lote mantém a receita e o acabamento escolhidos aqui, mesmo se você editar a receita geral depois.'),
    h('p',{class:'jogo-texto'},'Um funcionário da cantina ou um turno seu dá início ao lote se houver matéria-prima e equipamento. Lotes iniciados seguem ao mesmo tempo pelas etapas de produção.'),
    h('p',{class:'jogo-texto'},fila.length+'/'+LIMITE_SAFRAS_FILA+' na fila. Linhas diferentes podem operar juntas; lotes que usam a mesma máquina aguardam.'), 
    h('button',{type:'button',class:'bt',disabled:!incluir.length||!cabe,'data-jogo-foco':'programar-todas-safras',onclick:colocarTodas},
      incluir.length?'Enfileirar bebidas que faltam ('+incluir.length+')':'Todas as bebidas estão em produção ou na fila'),
    montarFormulario(jogo,s)),
  painelAjustesLote(jogo,s),
  caixa(h('h3',{},`Acompanhamento · ${contagem} em andamento`),
    !lista.length?h('p',{class:'jogo-texto'},'Nenhuma safra programada ainda.'):h('div',{class:'lote-lista'},...[...ativas,...arquivo].map(l=>{
      const nome=BEBIDAS[l.bebida]?.nome??l.bebida;
      const rotulo=ESCOLHAS_VINHO.rotulo[l.rotulo??l.perfil?.rotulo]?.nome;
      return h('article',{class:'lote-linha'},h('div',{},h('strong',{},nomeLote(l)),
          h('small',{},[`#${l.id}`,nome,`Dia ${l.dia}`,rotulo].filter(Boolean).join(' · '))),
        h('div',{},h('span',{class:'lote-etapa'},etapas[l.etapa]??l.etapa),l.emTransito&&h('small',{},'Em trânsito'),
          l.etapas?.length>1&&h('small',{},l.etapas.map(x=>etapas[x]??x).filter(x=>x!==etapas[l.etapa]).join(' · ')),
          l.etapa==='fila'&&h('small',{},vinicola.diagnosticoFilaSafras(s,l.id)),
          l.litros>0&&h('small',{},num.format(l.litros)+' L'),l.garrafas>0&&h('small',{},num.format(l.garrafas)+' garrafas')),
        l.etapa==='fila'&&h('button',{type:'button',class:'bt mini','data-jogo-foco':'cancelar-safra-'+l.id,
          onclick:()=>jogo.acao(()=>vinicola.cancelarSafraProgramada?.(s,l.id)??false,'O lote já saiu da fila.')},'Cancelar'));
    }))));
}
