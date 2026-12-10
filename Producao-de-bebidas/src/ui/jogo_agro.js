import {custoOperacionalSetor} from '../sim/verba_setores.js';
import {iconeTempo} from './jogo_tempo_visual.js';
import {h} from './dom.js';
import {climaDaFazenda,ambienteFermentacao,manejoCampo,CULTURAS_ESTUFA,estadoCicloEstufa,plantarEstufa,colherEstufa} from '../sim/agro_vinicola.js';
import {previsaoClima} from '../sim/clima_cultivo.js';
import {EQUIP_CULTIVO,SISTEMAS_CULTIVO,MANEJOS_CULTIVO,OCORRENCIAS_CULTIVO,PERFIS_NUTRIENTES,comprarEquipamentoCultivo,selecionarSistemaCultivo,prepararNutrientesCultivo,aplicarManejoCultivo,preverRiscoCultivo} from '../sim/cultivo_avancado.js';

const reais=n=>Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
const dec=n=>Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n);
const pct=n=>Math.round(n*100)+'%';
const sinal=n=>(n>0?'+':n<0?'−':'')+dec(Math.abs(n));
const estacao=c=>typeof c.estacao==='string'?c.estacao.charAt(0).toUpperCase()+c.estacao.slice(1):'';
const aviso=(a,b)=>h('div',{class:'agro-dado'},h('span',{},a),h('strong',{},b));
const card=(titulo,...conteudo)=>h('section',{class:'jogo-card agro-card'},h('h3',{},titulo),...conteudo);
const p=t=>h('p',{class:'jogo-texto'},t);
const bt=(txt,on,disabled=false,key=null)=>h('button',{type:'button',class:'bt mini',onclick:on,disabled,'data-jogo-foco':key},txt);
const desc=(titulo,txt,acao)=>h('article',{class:'agro-ficha'},h('div',{},h('strong',{},titulo),h('small',{},txt)),acao);
function desenho(chave) {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  const traços={
    chuva:'M7 19a4 4 0 0 1-1-8 5 5 0 0 1 10-3 6 6 0 0 1 11 5 3 3 0 0 1-2 6ZM10 23l-2 4m8-4-2 4m8-4-2 4',
    sol:'M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM16 3v3m0 20v3M3 16h3m20 0h3M7 7l2 2m14 14 2 2M7 25l2-2m14-14 2-2',
    raio:'M7 18a4 4 0 0 1-1-8 5 5 0 0 1 10-3 6 6 0 0 1 11 5 3 3 0 0 1-2 6M17 15l-5 8h6l-3 6',
    nuvem:'M7 22a5 5 0 0 1-1-10 6 6 0 0 1 12-3 6 6 0 0 1 9 7 3 3 0 0 1-2 6Z',
    estufa:'M3 28V12L16 4l13 8v16ZM3 12h26m-20 0v16m14-16v16m-7-24v24m0-8c-3-4-5-3-6-3m6 3c3-4 5-3 6-3',
    folha:'M10 24c-6-8 4-16 16-17-1 12-9 22-17 16m-3 5L21 12',
  };
  const path=document.createElementNS(ns,'path');path.setAttribute('d',traços[chave]??traços.sol);
  path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
  svg.append(path);return svg;
}
function risco(valor) {
  return !Number.isFinite(valor)?String(valor??'—'):valor>=55?'Alto':valor>=27?'Moderado':'Baixo';
}
function barra(rotulo,valor) {
  const v=Math.max(0,Math.min(100,Math.round(valor)||0));
  return h('div',{class:'agro-pressao'},h('label',{},rotulo,h('progress',{value:v,max:100,'aria-label':rotulo})),h('strong',{},v+'%'));
}

export function painelAgro(jogo,s) {
  const clima=climaDaFazenda(s), prox=previsaoClima(s.dia,4,s.nome);
  const a=s.cultivoAvancado, e=manejoCampo(s,s.produto), ar=ambienteFermentacao(s,clima);
  const riscoAmanha=preverRiscoCultivo(s,{clima:prox[1]??clima});
  const acao=(fn,erro)=>()=>jogo.acao(fn,erro);
  const acaoEstufa=acao(()=>colherEstufa(s),'A colheita não terminou ou o estoque está cheio.');
  const ciclo=estadoCicloEstufa(s,clima), nutr=a.nutrientes;
  const prontoNutr=nutr&&nutr.sistema===a.sistema&&nutr.validadeDia>s.dia;
  const safra=s.registroSafra;
  const resumo=h('div',{class:'agro-hoje'},iconeTempo(clima,{decorativo:true}),h('div',{},h('span',{},`Dia ${s.dia} · ${estacao(clima)}`),h('strong',{},clima.rotulo)),
    h('div',{class:'agro-termometro'},h('strong',{},`${dec(clima.minima)}° – ${dec(clima.maxima)}°C`),h('small',{},`${dec(clima.chuvaMm)} mm · vento ${dec(clima.ventoKmh)} km/h`)));
  const dias=h('ul',{class:'agro-previsao','aria-label':'Previsão dos próximos dias'},...prox.slice(1).map(d=>h('li',{},iconeTempo(d,{compacto:true,animar:false,decorativo:true}),
    h('span',{},`Dia ${d.dia}`),h('strong',{},d.rotulo),h('small',{},`${dec(d.minima)}° / ${dec(d.maxima)}°C`))));
  const campo=card('Previsão do tempo',resumo,dias,
    h('div',{class:'agro-dados'},aviso('Rendimento previsto no campo',pct(e.multiplicadorRendimento)),
      aviso('Tempo de cultivo no campo',pct(e.multiplicadorTempo)),aviso('Sala de fermentação',dec(ar.interno)+' °C'),aviso('Ritmo de fermentação',pct(ar.fator))),
    e.fenomenos.length>0&&p('Hoje no campo: '+e.fenomenos.join(' · ')+'.'),
    p('Os percentuais comparam com um dia de referência. Frio pode atrasar a fermentação; calor excessivo pode prejudicar o perfil sensorial.'),
    safra&&h('div',{class:'agro-nota'},h('strong',{},`Última colheita · Dia ${safra.dia}`),
      h('span',{},`${safra.unidades} un. · ${safra.brix==null?'':dec(safra.brix)+' °Brix · '}Qualidade sensorial ${sinal(safra.sensorial)} pts`)),
    ...s.fermentando.filter(l=>Number.isFinite(l.brixMosto)).slice(-4).map(l=>h('small',{class:'agro-lote'},`Mosto de ${l.variante || 'uva'}: ${dec(l.brixMosto)} °Brix antes da fermentação`)));
  const pressao=card('Manejo de pragas e doenças',
    h('div',{class:'agro-dados'},barra('Insetos',a.insetos),barra('Doenças fúngicas',a.fungos),aviso('Impacto ambiental atual',dec(a.impactoAmbiental||0)+' pts')),
    a.ocorrencia&&h('div',{class:'agro-nota',role:'status'},h('strong',{},'Alerta: '+OCORRENCIAS_CULTIVO[a.ocorrencia.id].nome),h('span',{},OCORRENCIAS_CULTIVO[a.ocorrencia.id].texto)),
    p('Cochonilhas, moscas-das-frutas e gafanhotos podem aparecer ao longo do jogo. Doenças fúngicas têm seu próprio manejo.'),
    p(`Risco amanhã: insetos ${risco(riscoAmanha.insetos).toLowerCase()} · fungos ${risco(riscoAmanha.fungos).toLowerCase()}. ${(riscoAmanha.razoes??[]).join(' ')}`),
    h('div',{class:'agro-lista'},...Object.entries(MANEJOS_CULTIVO).map(([id,d])=>desc(d.nome,d.descricao,
      bt(reais(d.custo),acao(()=>aplicarManejoCultivo(s,id),'Sem saldo, sem alvo presente ou manejo já usado hoje.'),
        s.caixa<d.custo||a.manejos?.[d.alvo]===s.dia||a[d.alvo]<5,`manejo-${id}`)))),
    p('O produto não aumenta o °Brix por si só. A nota muda pelo estado da colheita e do lote, não por aplicar um produto. As regras de manejo e os custos são do jogo.'));
  const hardware=card('Equipamentos e instalações',
    h('div',{class:'agro-lista'},...Object.entries(EQUIP_CULTIVO).map(([id,d])=>{
      const possuido=a.equip.includes(id);
      return desc(d.nome,d.descricao,possuido?h('span',{class:'agro-instalado'},'Instalado'):bt('Instalar · '+reais(d.custo),acao(()=>comprarEquipamentoCultivo(s,id),'Confira o saldo e os pré-requisitos do equipamento.'),s.caixa<d.custo,`equip-agro-${id}`));
    })));
  const modos=h('div',{class:'agro-lista'},...Object.entries(SISTEMAS_CULTIVO).map(([id,d])=>desc(d.nome,d.descricao,
    bt(a.sistema===id?'Selecionado':'Usar',acao(()=>selecionarSistemaCultivo(s,id),'Instale o equipamento antes de trocar de sistema.'),
      id===a.sistema||!!ciclo||!!d.equipamento&&!a.equip.includes(d.equipamento),`sistema-${id}`))));
  const preparo=a.sistema!=='solo'&&h('div',{class:'agro-passos'},h('h4',{tabindex:-1,'data-jogo-foco':'preparo-estufa'},'Preparar solução nutritiva'),
    h('ol',{},...['Encher o reservatório','Dissolver os nutrientes solúveis','Conferir pH e condutividade no painel','Acionar a circulação ou nebulização'].map(t=>h('li',{},t))),
    p(prontoNutr?`${PERFIS_NUTRIENTES[nutr.perfil]?.nome??'Solução'} pronta · vence no início do dia ${nutr.validadeDia}.`:'Sem solução pronta. Selecione o perfil para preparar o reservatório.'),
    h('div',{class:'agro-lista'},...Object.entries(PERFIS_NUTRIENTES).map(([id,d])=>desc(d.nome,d.descricao,
      bt('Preparar · '+reais(d.custo),acao(()=>prepararNutrientesCultivo(s,id),'Não foi possível preparar a solução.'),s.caixa<d.custo,`nutri-${id}`)))));
  const viveiro=card('Estufa: solo, hidroponia e aeroponia',
    h('div',{class:'agro-cabecalho'},desenho('estufa'),p('Na hidroponia, a solução circula junto às raízes. Na aeroponia, as raízes suspensas recebem a solução por nebulização. Aeração e manutenção importam nos dois sistemas.')),
    bt('Visitar estufa em 3D',()=>jogo.visitar('estufa')),modos,preparo,
    ciclo ? h('div',{class:'agro-nota'},h('strong',{},ciclo.nome+' · '+SISTEMAS_CULTIVO[ciclo.sistema].nome),
      barra(ciclo.pronto?'Pronto para colher':ciclo.abastecida?'Crescimento':'Solução vencida · crescimento reduzido',ciclo.progresso*100),
      h('small',{},`${ciclo.rendimento} un. previstas · qualidade ${sinal(ciclo.sensorial)} pts`),
      bt('Colher para a oficina',acaoEstufa,!ciclo.pronto,'colher-estufa')) :
      h('div',{class:'agro-lista'},...Object.entries(CULTURAS_ESTUFA).map(([id,d])=>desc(d.nome,
        'Vai para os insumos da oficina de fermentados após a colheita.',
        bt('Plantar · '+reais(custoOperacionalSetor(s,'estufa',d.custo)),acao(()=>plantarEstufa(s,id),'Confira o saldo e a solução nutritiva, se for cultivo sem solo.'),a.sistema!=='solo'&&!prontoNutr||s.caixa<custoOperacionalSetor(s,'estufa',d.custo),`plantar-estufa-${id}`)))));
  return h('div',{class:'jogo-pilha agro-painel'},campo,pressao,hardware,viveiro,h('details',{class:'jogo-card agro-fontes'},h('summary',{},'Modelo didático e fontes'),
    p('O clima é inspirado em ciclos do Sudeste brasileiro. Cada estação dura 24 dias de jogo. As estações são comprimidas. Temperaturas, crescimento, °Brix e preços do jogo são ilustrativos, não recomendações de plantio, defensivos ou preparo de uma solução real.'),
    h('ul',{},...[
      ['Embrapa: irrigação e qualidade da uva','https://www.embrapa.br/en/web/agencia-de-informacao-tecnologica/cultivos/uva-para-processamento/producao/sistemas-de-cultivo/irrigacao'],
      ['Embrapa: insetos-praga e manejo integrado','https://www.embrapa.br/web/agencia-de-informacao-tecnologica/cultivos/pessego/producao/manejo-fitossanitario/insetos-praga'],
      ['Embrapa: cultivo hidropônico, pH e condutividade','https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1121712/1/COT89.pdf'],
    ].map(([titulo,url])=>h('li',{},h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},titulo))))));
}
