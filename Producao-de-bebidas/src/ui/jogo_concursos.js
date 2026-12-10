import {custoOperacionalSetor} from '../sim/verba_setores.js';
import {h} from './dom.js';
import {CONCURSOS,agendaConcursos,iniciarConcurso,rodadaConcurso,responderConcurso,desistirConcurso} from '../sim/concursos.js';

const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const clamp=v=>Math.max(0,Math.min(100,v));
const num=v=>Math.round(v*10)/10;
const bt=(texto,onclick,key,disabled=false)=>h('button',{class:'bt',type:'button',onclick,disabled,'data-jogo-foco':key},texto);
const card=(...filhos)=>h('section',{class:'jogo-card concurso-card'},...filhos);
const desenhos={
  vinho:{rotulo:'Taça e mosto',cor:'#9f3554',silhueta:'M89 35h63l-9 47q-4 22-23 25v25h28v6H92v-6h26v-25q-19-3-24-25Z',liquido:'M94 75h53v34H94Z'},
  iogurte:{rotulo:'Copo da cultura',cor:'#e3cfad',silhueta:'M86 49h68l-9 84H95Z M85 41h70v8H85Z',liquido:'M88 68h64v69H88Z'},
  conservas:{rotulo:'Frasco de conserva',cor:'#779349',silhueta:'M96 39h48v13l11 9v67q0 9-9 9H94q-9 0-9-9V61l11-9Z',liquido:'M85 76h70v63H85Z'},
  colheita:{rotulo:'Caixa de colheita',cor:'#dd9c39',silhueta:'M70 57h100l-14 77H84Z',liquido:'M78 72h84v63H78Z'},
};
function ilustracao(id,sufixo='') {
  const d=desenhos[id]??desenhos.vinho,ns='http://www.w3.org/2000/svg';
  const cria=(tag,attrs)=>{const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x;};
  const svg=cria('svg',{viewBox:'0 0 240 156',role:'img','aria-label':d.rotulo,class:'concurso-arte'});
  svg.append(cria('ellipse',{cx:120,cy:138,rx:72,ry:8,fill:'#152e31',opacity:'.46'}),
    cria('path',{d:d.silhueta,fill:'#173a3e',stroke:'#c9ded6','stroke-width':3,'stroke-linejoin':'round'}));
  const clip=cria('clipPath',{id:'dtc-contorno-concurso-'+id+sufixo});clip.append(cria('path',{d:d.silhueta}));svg.append(clip);
  const fluido=cria('rect',{x:70,y:81,width:105,height:60,fill:d.cor,'clip-path':'url(#dtc-contorno-concurso-'+id+sufixo+')'});svg.append(fluido);
  svg.append(cria('path',{d:'M22 118V64h30v54Zm13-54V53h22m-28 35h13m-13 9h8m-8 9h13 M185 109l16-31 16 31Zm10-4h12',stroke:'#a8c3a9','stroke-width':2,fill:'none','stroke-linecap':'round'}));
  return {svg,fluido};
}
const sequencias={
  vinho:[['Erguer o cacho','Separar os engaços','Prensar a amostra'],[0,1,2]],
  iogurte:[['Preparar o copo','Misturar suavemente','Conferir a textura'],[0,1,2]],
  conservas:[['Organizar os vegetais','Distribuir no frasco','Conferir a vedação'],[0,1,2]],
  colheita:[['Selecionar a fruta','Separar as machucadas','Acomodar na caixa'],[0,1,2]],
};
const acoesMedir={vinho:'Capturar leitura do mosto',iogurte:'Capturar leitura do sensor',conservas:'Capturar leitura do indicador',colheita:'Registrar a leitura da balança'};
const acoesServir={vinho:'Dosar a taça',iogurte:'Porcionar o iogurte',conservas:'Completar a amostra',colheita:'Nivelar a caixa'};
function provaDeHabilidade(round,s,arte,onFeito) {
  const modo=round.tipo??['medir','preparar','servir'][round.indice%3], id=round.id;
  const alvo=Number.isFinite(round.alvo)?Math.round(round.alvo*100):46+((s.dia*7+(id?.length??4)*3)%21);
  const feedback=h('p',{class:'concurso-feed',role:'status'},'');
  const box=h('section',{class:'concurso-motor',tabindex:-1,'aria-label':'Ação na bancada'});
  const chegar=valor=>{feedback.textContent=`Precisão da bancada: ${Math.round(valor)} de 100.`;box.dataset.pronto='true';onFeito(valor);};
  const post=h('div',{class:'concurso-ilustra'},arte.svg);
  if(modo==='preparar'){
    const [alternativa]=sequencias[id]??sequencias.vinho;
    const etapas=round.ordem?.length&&round.gestos?.length
      ? round.ordem.map(chave=>round.gestos.find(o=>o.id===chave)?.texto??String(chave)) : alternativa;
    const roteiro=h('ol',{class:'concurso-roteiro'},...etapas.map((t,i)=>h('li',{'data-gesto':i},t)));
    let passo=0,erros=0;
    const ordemBotoes=Array.from(etapas.keys()).slice(1).concat(0);
    const botoes=h('div',{class:'concurso-gestos'},...ordemBotoes.map(i=>bt(etapas[i],()=>{
      if(passo===etapas.length)return;
      if(i!==passo){erros++;feedback.textContent='Fora de ordem. Confira a próxima etapa da bancada.';return;}
      const item=roteiro.children[passo++];item.dataset.feito='true';
      arte.fluido.setAttribute('y',String(101-passo*13));
      if(passo===etapas.length){for(const btn of botoes.children)btn.disabled=true;chegar(clamp(100-erros*15));}
      else feedback.textContent=`Etapa ${passo} de ${etapas.length} concluída.`;
    },'gesto-concurso-'+i)));
    box.append(h('h4',{},'Prepare na ordem'),post,roteiro,botoes,feedback);
  } else {
    const medir=modo==='medir';
    const nome=(medir?acoesMedir:acoesServir)[id]??'Usar bancada';
    let inicio=null, frame=0, leitura=0, animando=false, acabou=false, fase=0, ultimoT=0;
    const cursor=h('i',{'aria-hidden':'true'});
    const pista=h('div',{class:'concurso-pista',style:{'--alvo':alvo+'%'}},h('span',{'aria-hidden':'true'}),cursor);
    const ler=h('output',{'aria-live':'off'},'Pronto');
    const bot=bt('Começar',()=>{
      if(acabou)return;
      if(inicio===null){inicio=performance.now();ultimoT=inicio;fase=0;animando=true;bot.textContent=medir?'Capturar leitura':'Parar de servir';frame=requestAnimationFrame(tick);return;}
      acabar();
    },'acao-bancada');
    const acabar=()=>{
      animando=false;acabou=true;cancelAnimationFrame(frame);bot.disabled=true;
      ler.value=`${Math.round(leitura)} de 100 · alvo ${alvo}`;
      chegar(clamp(100-Math.max(0,Math.abs(leitura-alvo)-2.5)*(medir?3.25:3.05)));
    };
    function tick(t) {
      if(!animando||!box.isConnected||box.closest('#modal')?.hidden){
        if(box.isConnected&&animando){animando=false;inicio=null;bot.textContent='Começar';}
        return;
      }
      // Mantém o desafio jogável se o navegador perder quadros carregando a cena.
      fase+=Math.min(110,Math.max(0,t-ultimoT))/(medir?23:31);
      ultimoT=t;
      const p=fase;
      leitura=medir?100-Math.abs((p%200)-100):Math.min(100,p);
      cursor.style.left=leitura+'%';
      ler.value=Math.round(leitura)+' de 100';
      if(!medir){arte.fluido.setAttribute('y',String(137-leitura*.94));arte.fluido.setAttribute('height',String(leitura*.94));if(leitura>=100){acabar();return;}}
      frame=requestAnimationFrame(tick);
    }
    const ajuste=h('input',{type:'range',min:0,max:100,step:1,value:0,id:'concurso-ajuste-fino',name:'concurso-ajuste-fino',
      oninput:e=>{if(animando||acabou)return;leitura=Number(e.target.value);cursor.style.left=leitura+'%';
        if(!medir){arte.fluido.setAttribute('y',String(137-leitura*.94));arte.fluido.setAttribute('height',String(leitura*.94));}ler.value=Math.round(leitura)+' de 100';}});
    const ajusteBotao=bt('Confirmar ajuste',()=>{
      if(animando||acabou)return;
      acabou=true; bot.disabled=ajuste.disabled=ajusteBotao.disabled=true;
      leitura=Number(ajuste.value);chegar(Math.min(88,clamp(100-Math.max(0,Math.abs(leitura-alvo)-2.5)*3.25)));
    },'ajuste-bancada');
    const acessivel=h('details',{},h('summary',{},'Ajuste manual sem cronômetro'),h('p',{},'Acerte a marca pela escala; esta opção vale até 88 pontos de precisão.'),
      h('label',{for:'concurso-ajuste-fino'},'Posição da leitura'),ajuste,ajusteBotao);
    bot.addEventListener('click',()=>{if(animando){ajuste.disabled=ajusteBotao.disabled=true;}});
    box.append(h('h4',{},nome),post,h('p',{},medir?'Trave o ponteiro dentro da faixa dourada. O sensor vai e volta.':'Inicie o fluxo e pare ao alcançar a marca dourada. Não precisa manter o botão pressionado.'),
      h('div',{class:'concurso-leitura'},h('strong',{},`Alvo: ${alvo}/100`),ler),pista,bot,acessivel,feedback);
  }
  return box;
}
const col=(a,b)=>h('div',{},h('span',{},a),h('strong',{},b));
function fichaResultado(r,s) {
  if(!r)return null;
  if(r.estado==='desistiu'||r.estado==='expirado')return card(h('h3',{},'Última inscrição'),h('p',{},r.estado==='desistiu'?'Você desistiu da prova.':'A edição terminou antes de sua entrega.'));
  const linhas=r.placar??[];
  return card(h('span',{class:'concurso-kicker'},'Resultado da banca'),h('h3',{},r.posicao ? `${r.posicao}º lugar`:'Prova concluída'),
    h('div',{class:'concurso-resultados'},col('Prêmio',moeda.format(r.premio??0)),col('Reputação',String(r.reputacao??0)+' pts')),
    linhas.length>0&&h('ol',{class:'concurso-ranking'},...linhas.map(l=>h('li',{},h('span',{},(l.jogador?'Você':l.nome??l.rotulo??'Participante')),h('strong',{},num(l.pontos??l.nota??l.score??0)+' pts')))));
}
export function painelConcursos(jogo,s) {
  const naArena=jogo.app.local==='mercado'&&jogo.app.estacao?.mercado?.setor()==='concurso';
  const round=rodadaConcurso(s);
  const ultimo=s.concursos?.ultimo;
  const painel=h('div',{class:'jogo-pilha concurso-painel'});
  const topo=card(h('span',{class:'concurso-kicker'},'Circuito dos produtores · calendário da fazenda'),
    h('h3',{},'Pavilhão de concursos'),h('p',{},'Prepare amostras numa bancada, interprete os resultados e enfrente produtores que tomam decisões próprias. O material da prova é fornecido pelo pavilhão.'),
    !naArena&&bt('Ir ao pavilhão 3D',()=>jogo.visitar('concurso'),'ir-concurso'));
  painel.append(topo);
  if(naArena&&!round){
    const pratica=h('details',{class:'jogo-card'},h('summary',{},'Treinar na bancada · grátis'),h('p',{},'Pratique o sensor sem gastar inscrição nem contar para o placar.'));
    pratica.addEventListener('toggle',()=>{
      const atual=pratica.querySelector('.concurso-motor');
      atual?.remove();
      if(pratica.open)pratica.append(provaDeHabilidade({id:'vinho',tipo:'medir',alvo:.60},s,ilustracao('vinho','treino'),()=>{}));
    });
    painel.append(pratica);
  }
  if(round&&naArena){
    let precisão=null, escolha=null;
    const mostra=h('p',{class:'concurso-feed',role:'status'},'Complete a bancada e responda à pergunta para entregar a prova.');
    const enviar=bt('Entregar para avaliação',()=>{
      jogo.acao(()=>{
        const aval=responderConcurso(s,escolha,precisão);
        if(!aval)return false;
        jogo.feedbackConcurso={texto:aval.explicacao,pontos:aval.pontos};
        return true;
      },'Não foi possível entregar esta prova.');
    },'enviar-bancada',true);
    const atualizar=()=>{enviar.disabled=escolha===null||precisão===null; if(!enviar.disabled)mostra.textContent='Amostra pronta para a banca.';};
    const defs=CONCURSOS[round.id], arte=ilustracao(round.id);
    const rivais=round.rivais??[];
    const anterior=jogo.feedbackConcurso;
    painel.append(card(h('span',{class:'concurso-kicker'},`Bancada ${round.indice+1} de ${round.total}`),h('h3',{},defs?.nome??round.titulo),
      anterior&&h('p',{class:'concurso-feed'},`Etapa anterior: ${num(anterior.pontos)} pts. ${anterior.texto??''}`),
      h('div',{class:'concurso-estacoes'},provaDeHabilidade(round,s,arte,v=>{precisão=v;atualizar();}),
        h('fieldset',{class:'concurso-pergunta'},h('legend',{},round.titulo),h('p',{},round.texto),...(round.opcoes??[]).map((o,i)=>h('label',{},
          h('input',{type:'radio',name:'resposta-concurso',value:o.id,id:'resposta-concurso-'+i,onchange:()=>{escolha=o.id;atualizar();}}),o.texto)))),
      mostra,enviar));
    if(rivais.length)painel.append(card(h('h3',{},'Bancadas rivais'),h('ul',{class:'concurso-ranking'},...rivais.map(r=>h('li',{},h('span',{},r.nome??'Participante'),h('strong',{},r.nivel??r.perfil??'Competidor'))))));
    painel.append(h('details',{class:'jogo-card'},h('summary',{},'Desistir da prova'),h('p',{},'A inscrição não é devolvida.'),bt('Confirmar desistência',()=>jogo.acao(()=>desistirConcurso(s)),'desistir-concurso')));
    return painel;
  }
  const anterior=jogo.feedbackConcurso;
  if(anterior&&ultimo)painel.append(card(h('p',{class:'concurso-feed'},`Última etapa: ${num(anterior.pontos)} pts. ${anterior.texto??''}`)));
  const info=fichaResultado(ultimo,s);if(info)painel.append(info);
  painel.append(card(h('h3',{},'Agenda'),round&&h('p',{},'Há uma prova iniciada. Volte ao pavilhão para retomar.'),
    h('div',{class:'concurso-agenda'},...agendaConcursos(s).map(a=>{
      const d=CONCURSOS[a.id], il=ilustracao(a.id);
      const status=a.disponivel?'Inscrições abertas hoje':a.jaParticipou&&a.hoje?'Participação registrada':`Próxima edição: dia ${a.proximoDia}`;
      return h('article',{class:'concurso-edicao'},h('span',{class:'concurso-destaque'},status),il.svg,h('h4',{},a.nome),h('p',{},d?.subtitulo??''),h('strong',{},'Inscrição: '+moeda.format(custoOperacionalSetor(s,'pavilhao',a.entrada))),
        bt('Participar',()=>jogo.acao(()=>{const ok=iniciarConcurso(s,a.id);if(ok)jogo.feedbackConcurso=null;return ok;},'Confira a inscrição ou o saldo.'),'inscrever-'+a.id,!naArena||!a.disponivel||!!round||!!s.salaoFestas?.ativo||s.caixa<custoOperacionalSetor(s,'pavilhao',a.entrada)));
    }))));
  return painel;
}
