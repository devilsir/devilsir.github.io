import { h, toast } from './dom.js';
import { ROBOS_LIMPEZA,roboLimpezaInstalado } from '../sim/robos_limpeza.js';
import {INSUMOS_LIMPEZA,preferenciaInsumoLimpeza,definirInsumoRotinaLimpeza,estoqueInsumosLimpeza} from '../sim/residuos_setores.js';
import {painelResiduos} from './jogo_residuos.js';
import { icone } from './icones.js';
import { CUSTO_CONTRATAR_LIMPEZA, MAX_EQUIPE_LIMPEZA, MAX_VERBA_LIMPEZA, custoRotinaLimpeza, SETORES_HIGIENE, UPGRADES_HIGIENE,
  estadoHigieneSetor, resumoHigiene, iniciarLimpezaSetor, definirLimpezaAutomatica, definirVerbaLimpeza,
  contratarEquipeLimpeza, dispensarEquipeLimpeza, comprarUpgradeLimpeza,comprarRoboLimpeza } from '../sim/higiene_setores.js';

const brl = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
const reais = n => brl.format(Number(n)||0);
const button = (titulo,onclick,attrs={}) => h('button',{type:'button',class:'bt',onclick,...attrs},titulo);
const texto = valor => h('p',{class:'jogo-texto'},valor);
const card = (titulo,...itens) => h('section',{class:'jogo-card'},h('h3',{},titulo),...itens);
const dado = (rotulo,valor,nota) => h('div',{class:'jogo-dado'},h('span',{},rotulo),h('strong',{},valor),nota && h('small',{},nota));
const fasesLogistica={estoque:'Retirando material na Casa de Limpeza',ida:'Levando material ao setor',lixeiras:'Esvaziando as lixeiras',volta:'Voltando à Casa de Limpeza',idaLavagem:'Levando o material à cuba',lavarUtensilios:'Lavando as ferramentas que usou',descarte:'Entregando resíduos na Casa de Limpeza',guardar:'Guardando o material'};
const resultados = {aprovada:'Aprovada',advertencia:'Advertência',interdicao:'Interdição'};

export function ultimaVistoriaHigiene(s) {
  const v=resumoHigiene(s).vistoria;
  if (!v) return texto('Ainda não há vistoria registrada por setor nesta partida.');
  const setor=SETORES_HIGIENE[v.setorCritico]?.nome;
  return texto(`Última vistoria · dia ${v.dia} · ${resultados[v.resultado]??v.resultado} · ${v.nota}%${setor ? ` · menor nota: ${setor}` : ''}.`);
}

export function painelHigiene(jogo,s) {
  const r=resumoHigiene(s);
  const saldo=Math.max(0,r.verba-r.gasto);
  const verba=h('input',{id:'higiene-verba',type:'number',min:0,max:MAX_VERBA_LIMPEZA,step:1,inputmode:'numeric',value:r.verba,required:true});
  const aplicar=(fn,msg,e)=>jogo.acao(fn,msg,e?.currentTarget);
  const estados=Object.keys(SETORES_HIGIENE).map(id=>[id,estadoHigieneSetor(s,id)]);
  const estoqueMateriais=estoqueInsumosLimpeza(s);
  const manualAtiva=estados.some(([,e])=>e.origem==='manual');
  const robos=Object.entries(ROBOS_LIMPEZA);
  const nRobos=robos.filter(([id])=>roboLimpezaInstalado(s,id)).length;
  const setores=estados.map(([id,e])=>{
    const d=SETORES_HIGIENE[id];
    const pct=Math.round(e.qualidade);
    const teto=Number.isFinite(e.limiteAuto)?e.limiteAuto:null;
    const material=preferenciaInsumoLimpeza(s,id), seletor='material-rotina-'+id;
    const status=e.logistica&&fasesLogistica[e.logistica.fase] ? fasesLogistica[e.logistica.fase] : e.limpando ? `Em limpeza · ${Math.round(e.progresso*100)}%` : pct>=85 ? 'Em ordem' : pct>=65 ? 'Atenção' : 'Limpeza necessária';
    const impactos=[e.penalidadeQualidade<0 && `−${Math.abs(e.penalidadeQualidade)} na qualidade simulada`,
      e.atrasoManutencao>0 && `manutenção: +${Math.round(e.atrasoManutencao*100)}% de tempo`].filter(Boolean);
    return h('article',{class:'jogo-card'},
      h('h4',{},d.nome),
      h('div',{class:'jogo-indicadores'},dado('Limpeza',`${pct}%`,status),
        dado('Rotina',e.automatica?'Automática':'Manual',e.limpando?(e.origem==='manual'?'Por solicitação':'Equipe em serviço'):e.automatica?`Até ${reais(custoRotinaLimpeza(s,id))} por limpeza`:null)),
      h('progress',{max:100,value:e.limpando?Math.round(e.progresso*100):pct,'aria-label':e.limpando?`Andamento da limpeza em ${d.nome}`:`Nível de limpeza em ${d.nome}`}),
      e.automatica&&teto!==null&&texto(`Limite do setor hoje: ${reais(teto)} · gasto: ${reais(e.gastoAuto)}`),
      impactos.length>0 && texto(impactos.join(' · ')),
      e.insumo&&INSUMOS_LIMPEZA[e.insumo]&&texto('Em uso: '+INSUMOS_LIMPEZA[e.insumo].nome),
      h('div',{class:'jogo-residuo-compra'},h('label',{for:seletor},'Material da rotina'),h('select',{id:seletor,name:seletor,'data-jogo-foco':seletor,onchange:ev=>aplicar(()=>definirInsumoRotinaLimpeza(s,id,ev.target.value),'Não foi possível ajustar o material.',ev)},
        ...[['auto','Automático (usa o estoque)'],['nenhum','Limpeza básica'],...Object.entries(INSUMOS_LIMPEZA).map(([k,x])=>[k,`${x.nome} · ${estoqueMateriais[k]??0} un.`])].map(([k,label])=>h('option',{value:k,selected:material===k},label)))),
      h('div',{class:'jogo-acoes'},
        button('Iniciar limpeza manual',ev=>{
          if(aplicar(()=>iniciarLimpezaSetor(s,id),'Este setor já está limpo ou tem uma limpeza em andamento.',ev)) toast('Limpeza agendada. Volte ao jogo para o tempo passar.');
        },{disabled:manualAtiva||e.ocupado||e.sujeira<.025,'data-jogo-foco':`higiene-manual-${id}`}),
        button(e.automatica?'Desativar rotina':'Ativar rotina',ev=>aplicar(()=>definirLimpezaAutomatica(s,id,!e.automatica),'Não foi possível ajustar a rotina.',ev),
          {'aria-pressed':e.automatica?'true':'false','aria-label':`${e.automatica?'Desativar':'Ativar'} rotina em ${d.nome}`,'data-jogo-foco':`higiene-auto-${id}`})));
  });
  return h('div',{class:'jogo-pilha jogo-higiene'},
    card(h('span',{class:'menu-card-titulo'},icone('gear',20),'Limpeza e manutenção'),
      button('Visitar a Casa de Limpeza',()=>jogo.visitar('limpeza'),{'data-jogo-foco':'visitar-casa-limpeza'}),
      texto('A sujeira aumenta com o expediente e o uso dos equipamentos. Limpe por setor, manualmente ou com uma equipe. O tempo de limpeza avança fora deste menu.'),
      h('div',{class:'jogo-indicadores'},dado('Limpeza média',`${Math.round(r.media)}%`),dado('Risco de vistoria',r.risco),
        dado('Verba disponível hoje',reais(saldo),`Gasto: ${reais(r.gasto)} de ${reais(r.verba)}`)),
      h('div',{class:'jogo-acoes'},button('Voltar ao jogo',()=>jogo.ui.fecharModal(),{class:'bt jogo-principal'}),button('Robôs de limpeza',()=>jogo.focar('higiene-robos')),button('Lixeiras e resíduos',()=>{const sec=jogo.corpo.querySelector('[data-secao-residuos]');sec?.focus();sec?.scrollIntoView({block:'start'});}),button('Ver vistoria',()=>jogo.irTab('eventos')),button('Verba dos setores',()=>jogo.irTab('verbas')))),
    h('section',{class:'jogo-card','data-jogo-foco':'higiene-estoque-casa',tabindex:'-1'},
      h('h3',{},'Casa de Limpeza · estoque e coleta'),
      h('div',{class:'jogo-indicadores'},...Object.entries(INSUMOS_LIMPEZA).map(([id,d])=>dado(d.nome,`${estoqueMateriais[id]??0} un.`)),
        dado('Resíduos entregues',s.residuosSetores?.deposito?.total??0)),
      button('Repor materiais',()=>jogo.focar('higiene-consumiveis')),
      texto('Com verba e rotina automática ativa, a equipe retira os materiais aqui, limpa bancadas e equipamentos, esvazia as lixeiras e traz os resíduos de volta. Antes de guardar, lava os utensílios na cuba. Sem produto disponível, usa o kit básico.')),
    h('section',{class:'jogo-card','data-jogo-foco':'higiene-robos',id:'higiene-robos',tabindex:'-1','aria-labelledby':'higiene-robos-titulo'},
      h('h3',{id:'higiene-robos-titulo'},'Robôs de limpeza'),
      h('div',{class:'jogo-indicadores'},dado('Robôs instalados',`${nRobos} de ${robos.length}`,'Loja e Oficina dos Fermentados já vêm equipadas.')),
      texto('As outras patrulhas são compradas separadamente. Os robôs limpam o piso e recolhem resíduos leves; a equipe ainda cuida de bancadas, lixeiras e objetos maiores.'),
      h('div',{class:'jogo-catalogo-compras'},...robos.map(([id,d])=>{
        const instalado=roboLimpezaInstalado(s,id),foco='higiene-robo-'+id;
        return h('article',{class:'jogo-item-compra'},
          icone('gear',23),h('div',{class:'jogo-compra-info'},h('h4',{},d.nome),texto(d.descricao)),
          instalado?h('span',{role:'status','data-jogo-foco':foco,tabindex:'-1'},d.inicial?'Instalado • inicial':'Instalado'):
            button(`Comprar • ${reais(d.custo)}`,ev=>{
              if(aplicar(()=>comprarRoboLimpeza(s,id),'Saldo insuficiente ou robô já instalado.',ev))toast('Patrulha instalada em '+d.nome+'.');
            },{disabled:!Number.isFinite(s.caixa)||s.caixa<d.custo,'aria-label':`Comprar robô para ${d.nome} por ${reais(d.custo)}`,'data-jogo-foco':foco}));
      }))),
    ...painelResiduos(jogo,s),
    card('O que a vistoria representa',
      texto('O jogo simula a retirada de resíduos, a higiene de bancadas e utensílios e a lavagem interna de máquinas fechadas quando faz sentido. Jato e calor são recursos visuais, não uma exigência para todo equipamento.'),
      h('div',{class:'jogo-acoes'},h('a',{class:'bt',href:'https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2002/res0275_21_10_2002_rep.html',target:'_blank',rel:'noopener noreferrer'},'Anvisa · Boas práticas em alimentos'),
        h('a',{class:'bt',href:'https://www.gov.br/pt-br/servicos/elaborar-manual-de-boas-praticas-de-fabricacao-importacao-e-exportacao-para-estabelecimentos-de-bebidas-vinhos-e-derivados-da-uva-e-do-vinho',target:'_blank',rel:'noopener noreferrer'},'MAPA · Boas práticas em bebidas'))),
    card('Equipe e orçamento',
      texto('Ative a rotina nos setores desejados. A equipe só assume uma tarefa se houver vaga na escala, dinheiro em caixa e verba diária disponível. Pode fazer uma limpeza manual de cada vez, sem usar a verba.'),
      h('div',{class:'jogo-indicadores'},dado('Equipe de limpeza',`${r.equipe} / ${MAX_EQUIPE_LIMPEZA}`,`${r.disponiveis} disponível(is)`)),
      h('form',{class:'jogo-acoes',onsubmit:ev=>{ev.preventDefault();if(verba.reportValidity())aplicar(()=>definirVerbaLimpeza(s,verba.valueAsNumber),'Informe uma verba diária válida.');}},
        h('label',{for:'higiene-verba'},'Limite diário (R$) ',verba),
        h('button',{type:'submit',class:'bt','data-jogo-foco':'higiene-verba-salvar'},'Salvar verba')),
      h('div',{class:'jogo-acoes'},
        button(`Contratar · ${reais(CUSTO_CONTRATAR_LIMPEZA)}`,ev=>aplicar(()=>contratarEquipeLimpeza(s),'Sem saldo ou vagas para contratar.',ev),
          {disabled:r.equipe>=MAX_EQUIPE_LIMPEZA||s.caixa<CUSTO_CONTRATAR_LIMPEZA,'data-jogo-foco':'higiene-contratar'}),
        button('Dispensar 1 funcionário',ev=>aplicar(()=>dispensarEquipeLimpeza(s),'Aguarde um funcionário ficar disponível.',ev),
          {disabled:r.disponiveis<=0,'data-jogo-foco':'higiene-dispensar'}))),
    card('Equipamentos e melhorias',
      h('div',{class:'jogo-catalogo-compras'},...Object.entries(UPGRADES_HIGIENE).map(([id,d])=>{
        const comprado=!!r.upgrades[id];
        return h('article',{class:'jogo-item-compra'},icone('cube',23),
          h('div',{class:'jogo-compra-info'},h('h4',{},d.nome),texto(d.descricao)),
          button(comprado?'Instalado':`Comprar · ${reais(d.custo)}`,ev=>aplicar(()=>comprarUpgradeLimpeza(s,id),'Saldo insuficiente ou melhoria já instalada.',ev),
            {disabled:comprado||s.caixa<d.custo,'aria-label':comprado?`${d.nome} instalado`:`Comprar ${d.nome}`,'data-jogo-foco':`higiene-upgrade-${id}`}));
      }))),
    card('Setores',h('div',{class:'jogo-higiene-setores'},...setores)));
}
