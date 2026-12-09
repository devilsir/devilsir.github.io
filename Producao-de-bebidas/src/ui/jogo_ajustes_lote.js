import {h,toast} from './dom.js';
import {BEBIDAS} from '../sim/catalogo_jogo.js';
import * as vm from '../sim/vinicola.js';
import * as ajuste from '../sim/ajustes_lote.js';

const fase={mosto:'Em fermentação',posFermentacao:'Fermentação encerrada · aguarda laboratório',pronto:'Liberado para envase'};
const estados={livre:'Pode ajustar',estabilizando:'Em estabilização no jogo',reavaliar:'Pronto para reanalisar',reavaliado:'Reavaliado',aguardaLab:'Aguarda análise normal'};
const nivelPadrao={0:{nome:'Sem adição'},1:{nome:'Leve'},2:{nome:'Médio'},3:{nome:'Intenso'}};
const decimal=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const texto=t=>h('p',{class:'jogo-texto'},t);
const bot=(nome,f,id,desativado=false)=>h('button',{type:'button',class:'bt mini',onclick:f,disabled:desativado,'data-jogo-foco':id},nome);
const card=(titulo,...xs)=>h('section',{class:'jogo-card lote-card'},h('h3',{},titulo),...xs);
function opcoes(dados) {
 if(Array.isArray(dados))return dados.map((o,i)=>[String(o?.id??o?.nivel??o?.valor??(typeof o==='number'?o:i)),typeof o==='string'?o:o?.nome??o?.rotulo??nivelPadrao[i]?.nome??String(o)]);
 return Object.entries(dados??nivelPadrao).map(([v,o])=>[v,typeof o==='string'?o:o?.nome??o?.rotulo??v]);
}
function rotulo(s,id,dados,padrao) {
 const c=h('select',{id,name:id},...dados.map(([v,t])=>h('option',{value:v,selected:v===padrao},t)));
 return h('label',{for:id},s,c);
}
export function alertasDeMosto(s) {
 return (vm.listarLotesAjustaveis?.(s)??[]).filter(l=>l.etapa==='mosto'&&l.bebida==='vinho'&&
   Number.isFinite(l.brixMosto)&&l.brixMosto<20.5&&!l.ajuste?.acucarMosto);
}
export function painelAjustesLote(jogo,s) {
 const lotes=vm.listarLotesAjustaveis?.(s)??[];
 return card('Ajustar bebidas em produção',
   texto('Durante a fermentação, o ajuste de açúcar é registrado no histórico do mosto. Depois, ele muda a doçura percebida. O álcool interfere na leitura do refratômetro: o °Brix aparente não mede sozinho o açúcar residual do vinho.'),
   texto('Os níveis são escolhas do jogo, não dosagens de produção. Exagerar no açúcar ou no aroma pode piorar a nota; clientes têm preferências e desgostos diferentes. Os ajustes não alteram garrafas já envasadas.'),
   alertasDeMosto(s).length>0&&h('div',{class:'agro-nota',role:'status','data-jogo-foco':'alerta-mosto',tabindex:-1},
     h('strong',{},'Alerta do laboratório · mosto abaixo da faixa do jogo'),texto('Revise a safra sinalizada. Corrigir o mosto é opcional; manter o perfil original também é uma escolha.')),
   !lotes.length&&texto('Nenhum lote líquido disponível. Programe uma safra e consulte aqui quando ela chegar à fermentação ou estiver pronta para envase.'),
   lotes.length>0&&h('div',{class:'ajustes-lotes'},...lotes.map((l,i)=>{
     const chave=l.chave??l.id, fila=l.ajuste, flavor=fila?.sabor??fila?.aroma;
     const nome=l.nome||BEBIDAS[l.bebida]?.nome||'Lote';
     const ctx=fase[l.etapa]??l.etapa, status=estados[l.situacao]??l.situacao;
     const info=h('div',{class:'ajustes-lote-head'},h('div',{},h('strong',{},nome),
       h('small',{},[BEBIDAS[l.bebida]?.nome,ctx,Number.isFinite(l.saldoL)?decimal.format(l.saldoL)+' L':null].filter(Boolean).join(' · '))),
       status&&h('span',{class:'lote-etapa'},status));
     const prev=Number.isFinite(l.brixMosto)&&l.etapa==='mosto'
       ? texto('Referência inicial do mosto: '+decimal.format(l.brixMosto)+' °Brix. Não é a leitura atual do vinho.') : null;
     const saborTexto=typeof flavor==='string'?(ajuste.SABORES_AJUSTE?.[flavor]?.nome??flavor):null;
     const anotacao=fila&&h('div',{class:'ajustes-lote-nota'},
       saborTexto&&h('span',{},'Aroma: '+saborTexto),
       (fila.acucarMosto??0)>0&&h('span',{},'Correção do mosto · nível '+fila.acucarMosto),
       (fila.acucarFinal??0)>0&&h('span',{},'Doçura de acabamento · nível '+fila.acucarFinal),
       Number.isFinite(fila.brixEquivalente)&&h('span',{},'Equivalente estimado do mosto: '+decimal.format(fila.brixEquivalente)+' °Brix'),
       Number.isFinite(fila.notaSensorial)&&h('span',{},'Equilíbrio sensorial '+(fila.notaSensorial>=0?'+':'')+fila.notaSensorial+' pts'),
       fila.intensidade>0&&h('span',{},'Intensidade aromática: '+fila.intensidade+'/3'));
     let formulario=null;
     if(l.situacao==='livre'||l.situacao==='reavaliado') {
       const ids={acucar:'acucar-lote-'+i,sabor:'sabor-lote-'+i,intensidade:'aroma-lote-'+i};
       const sabores=[['','Sem novo aroma'],...opcoes(ajuste.SABORES_AJUSTE??{}).filter(([v])=>v&&v!=='nenhum')];
       const btn=h('button',{type:'submit',class:'bt mini','data-jogo-foco':'aplicar-ajuste-'+i,disabled:true},'Aplicar ajuste ao lote');
       const custoInfo=texto('Escolha um ajuste.');
       const campoA=rotulo(l.etapa==='mosto'?'Correção do mosto':'Doçura final',ids.acucar,opcoes(ajuste.NIVEIS_ACUCAR),'0');
       const campoS=l.etapa==='mosto'?null:rotulo('Aroma ou especiaria',ids.sabor,sabores,'');
       const campoI=l.etapa==='mosto'?null:rotulo('Intensidade do aroma',ids.intensidade,opcoes(ajuste.NIVEIS_INTENSIDADE).filter(([n])=>Number(n)>0),'1');
       const ler=()=>{const acucar=Number(campoA.querySelector('select').value)||0;
         const sabor=String(campoS?.querySelector('select').value??'');return {acucar,sabor,intensidade:sabor?Number(campoI.querySelector('select').value)||1:0};};
       const precificar=()=>{const o=ler(), custo=(vm.preverCustoAjuste??ajuste.preverCustoAjuste)?.(s,chave,o);
         btn.disabled=!o.acucar&&!o.sabor||custo===null||Number.isFinite(custo)&&s.caixa<custo;
         custoInfo.textContent=Number.isFinite(custo)?'Custo: '+brl.format(custo):o.acucar||o.sabor?'A escolha precisa ser compatível com a fase do lote.':'Escolha um ajuste.';
       };
       formulario=h('details',{class:'ajustes-lote-form'},h('summary',{},l.etapa==='mosto'?'Ajustar açúcar do mosto':'Ajustar doçura e aroma'),
         h('form',{onchange:precificar,onsubmit:e=>{
            e.preventDefault(); const {acucar,sabor,intensidade}=ler();
            if(!acucar&&!sabor){toast('Escolha um ajuste de açúcar ou aroma.');return;}
            jogo.acao(()=>vm.ajustarLote(s,chave,{acucar,sabor,intensidade}),'Confira o saldo, a fase e se o lote já recebeu esse tipo de ajuste.');
         }},h('div',{class:'jogo-form'},campoA,campoS,campoI),custoInfo,btn));
       precificar();
     }
     return h('article',{class:'ajustes-lote'},info,prev,anotacao,
       l.situacao==='estabilizando'&&texto('Aguarde a estabilização. O lote não vai ao envase antes de ser aprovado novamente.'),
       l.situacao==='reavaliar'&&!l.podeReavaliar&&texto('Aguarde a análise normal do laboratório antes do envase.'),
       l.podeReavaliar&&bot('Reanalisar lote · 1 análise',()=>jogo.acao(()=>vm.reavaliarLoteAjustado(s,chave),'Confira se o laboratório está equipado e se há insumos de análise.'),'reanalisar-lote-'+i),
       formulario);
   })),
   h('details',{class:'jogo-texto'},h('summary',{},'Sobre a leitura do mosto'),
     h('a',{href:'https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis/annex-a-methods-of-analysis-of-wines-and-musts/section-2-physical-analysis/evaluation-by-refractometry-of-the-sugar-concentration-in-grape-musts%2C-concentrated-grape-musts-and-r',target:'_blank',rel:'noopener noreferrer'},'OIV: refratometria em mostos de uva')));
}
