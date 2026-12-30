(()=>{'use strict';
const P=window.ROULETTE_PAYLOAD,A=P.assets,EXTRA_DBS=window.ROULETTE_ENGLISH_BANKS||{},CAFE_DBS=window.ROULETTE_CAFE_CIENCIA_BANK||{},BUILTIN_PRESETS=window.ROULETTE_BUILTIN_PRESETS||{},DEFAULT_DBS={...(P.dbs||{}),...EXTRA_DBS,...CAFE_DBS},POS=P.positions,CREDITS=P.credits;
const TOUCH_PERF_PROFILE=matchMedia('(pointer: coarse)').matches||'ontouchstart'in window;
if(TOUCH_PERF_PROFILE){
  // Assets equivalentes em resolução adequada para tablets/celulares.
  // Evita decodificar texturas 4K e ícones 1024px que aparecem a ~100px na UI.
  Object.assign(A,{
    'xicara de cima.png':'./assets/embedded/xicara-de-cima-tablet.webp',
    'botao_girar.png':'./assets/embedded/botao-girar-tablet.webp',
    'botao_girar_hover.png':'./assets/embedded/botao-girar-hover-tablet.webp',
    'setavoltar.png':'./assets/embedded/setavoltar-tablet.webp',
    'setavoltar_hover.png':'./assets/embedded/setavoltar-hover-tablet.webp',
    'setadica.png':'./assets/embedded/setadica-tablet.webp'
  });
}
const DB_KEY='qc1_db_clean_questions_v2',PRE_KEY='qc1_predefs',HIST_KEY='qc1_history_clean_v1';
const PROF=window.ROLETA_PROFESSOR;
function isTestAreaName(n){let s=String(n||'').trim().toLowerCase();return s==='teste'||s==='test'||s==='área teste'||s==='area teste'||s.startsWith('teste ')}
function inferSubject(q,mode=''){
  if(q&&String(q.materia||'').trim())return String(q.materia).trim();
  let comp=String(q?.bncc?.componente||'').toLowerCase();
  if(comp.includes('ingles')||comp.includes('inglês'))return'Inglês';
  if(comp.includes('biolog'))return'Biologia';
  if(comp.includes('quím')||comp.includes('quim'))return'Química';
  if(['6º ano','7º ano','8º ano','9º ano'].includes(mode))return'Inglês';
  return'Química';
}
function mergeDefaultModes(db){
  db=db||{};
  const clone=v=>JSON.parse(JSON.stringify(v));
  Object.entries(DEFAULT_DBS||{}).forEach(([mode,builtin])=>{
    const pacotes=[...new Set((builtin.perguntas||[]).map(q=>q&&q.builtin_patch).filter(Boolean))];
    if(mode==='9º ano'&&db[mode]&&db[mode]._metadata?.chatReplacementVersion!==builtin._metadata?.chatReplacementVersion){
      const saved=db[mode];
      const preserved=(saved.perguntas||[]).filter(q=>inferSubject(q,mode)!=='Inglês'&&!q.builtin_patch);
      const preservedAreas=new Set(preserved.map(q=>String(q.area||'')));
      const extraAreas=Object.fromEntries(Object.entries(saved.areas||{}).filter(([area])=>preservedAreas.has(area)));
      db[mode]={...saved,areas:{...extraAreas,...clone(builtin.areas)},perguntas:[...preserved,...clone(builtin.perguntas)],_metadata:clone(builtin._metadata),_pacotes:pacotes};
      return;
    }
    if(!db[mode]){db[mode]={...clone(builtin),_pacotes:pacotes};return}
    const d=db[mode];
    // Cada pacote entra uma única vez: pergunta editada ou excluída pelo professor não volta.
    const aplicados=new Set(Array.isArray(d._pacotes)?d._pacotes:[]);
    const novas=(builtin.perguntas||[]).filter(q=>q&&q.builtin_patch&&!aplicados.has(q.builtin_patch));
    d.areas=d.areas||{};
    Object.entries(builtin.areas||{}).forEach(([a,c])=>{if(!(a in d.areas))d.areas[a]=clone(c)});
    if(mode==='Café com Ciência')d.dificuldades=[...new Set([...(Array.isArray(d.dificuldades)?d.dificuldades:[]),...(builtin.dificuldades||[])])];
    else if(!Array.isArray(d.dificuldades)||!d.dificuldades.length)d.dificuldades=clone(builtin.dificuldades||['Fácil','Médio','Difícil']);
    if(!Array.isArray(d.perguntas))d.perguntas=[];
    const existing=new Set(d.perguntas.map(q=>String(q.area||'')+'||'+String(q.pergunta||'')));
    novas.forEach(q=>{
      const k=String(q.area||'')+'||'+String(q.pergunta||'');
      if(!existing.has(k)){d.perguntas.push(clone(q));existing.add(k)}
    });
    d._pacotes=[...new Set([...aplicados,...pacotes])];
  });
  return db;
}
// Revisão de conteúdo (banco-extra.js) nas cópias já salvas neste navegador.
function aplicarRevisao(db){Object.entries(db||{}).forEach(([mode,d])=>window.ROLETA_REVISAO?.revisarLista(d?.perguntas,mode));return db}
function aplicarRevisaoPredefs(pre){Object.values(pre||{}).forEach(p=>window.ROLETA_REVISAO?.revisarLista(p?.perguntas,p?.modo));return pre}
// Atualiza o gabarito dos bancos químicos já salvos no navegador.
// Altera apenas questões originais ainda na disposição antiga; mantém perguntas editadas/criadas pelo usuário.
function migrateChemistryAnswerKeys(db){
  const oldNames={
    '3º ano':{
      "Qual opção é um exemplo de sal 'do bem' em pequena quantidade na água do café, por contribuir com extração?":
        'Qual íon, além do cálcio (Ca²⁺), contribui significativamente para a dureza da água utilizada no preparo do café?'
    },
    'Coffee Lovers':{
      'Um composto indesejado que pode aumentar com torra alta (em alguns casos) é:':
        'Qual substância indesejada pode se formar nas etapas iniciais da torra do café a partir de açúcares e asparagina?'
    }
  };
  const legacyAlts={
    '3º ano':{
      "Qual opção é um exemplo de sal 'do bem' em pequena quantidade na água do café, por contribuir com extração?":
        ['Magnésio (Mg²⁺)','Cálcio (Ca²⁺)','Bicarbonato (HCO₃⁻)','Sódio (Na⁺)']
    },
    'Coffee Lovers':{
      'Um composto indesejado que pode aumentar com torra alta (em alguns casos) é:':
        ['Acrilamida','Sacarose intacta','Água destilada','Oxigênio puro']
    }
  };
  const altSig=(arr)=>JSON.stringify((arr||[]).map(x=>String(x)).sort());
  ['1º ano','2º ano','3º ano','Coffee Lovers'].forEach(mode=>{
    const saved=db?.[mode]?.perguntas,builtin=DEFAULT_DBS?.[mode]?.perguntas;
    if(!Array.isArray(saved)||!Array.isArray(builtin))return;
    const byKey=new Map(builtin.map(q=>[String(q.area||'')+'||'+String(q.pergunta||''),q]));
    for(const q of saved){
      if(!q||!Array.isArray(q.alternativas)||Number(q.correta)!==0)continue;
      const originalText=String(q.pergunta||'');
      const mappedText=oldNames[mode]?.[originalText]||originalText;
      const ref=byKey.get(String(q.area||'')+'||'+mappedText);
      if(!ref||!Array.isArray(ref.alternativas))continue;
      const oldLegacy=legacyAlts[mode]?.[originalText];
      const unmodified=oldLegacy
        ? JSON.stringify(q.alternativas)===JSON.stringify(oldLegacy)
        : altSig(q.alternativas)===altSig(ref.alternativas)
          && String(q.alternativas[0])===String(ref.alternativas[ref.correta]);
      if(!unmodified)continue;
      q.alternativas=ref.alternativas.slice();
      q.correta=ref.correta;
      if(oldLegacy){
        q.pergunta=ref.pergunta;
        q.dica_texto=ref.dica_texto;
      }
    }
  });
  return db;
}
// Atualiza perguntas de Química incorporadas em versões antigas sem apagar
// questões adicionadas pelo usuário nem alterar aquelas cujas alternativas foram editadas.
function migrateChemistryRevision(db){
  const legacy=P?.chemistry_revision?.legacy;
  if(!legacy||!db)return db;
  const altSig=(arr)=>{
    const string=JSON.stringify((arr||[]).map(x=>String(x)).sort());
    let hash=2166136261;
    for(let i=0;i<string.length;i++)hash=Math.imul(hash^string.charCodeAt(i),16777619)>>>0;
    return hash.toString(36);
  };
  Object.entries(legacy).forEach(([mode,rows])=>{
    const saved=db?.[mode]?.perguntas,builtin=DEFAULT_DBS?.[mode]?.perguntas;
    if(!Array.isArray(saved)||!Array.isArray(builtin)||!Array.isArray(rows))return;
    const byOld=new Map(rows.map(entry=>[entry[0]+'||'+entry[1],entry]));
    saved.forEach(q=>{
      if(!q||!Array.isArray(q.alternativas))return;
      const old=byOld.get(String(q.area||'')+'||'+String(q.pergunta||''));
      if(!old||altSig(q.alternativas)!==old[2])return;
      const updated=builtin[old[3]];
      if(!updated||updated.area!==old[0])return;
      const customHint=String(q.dica_texto||'')!==String(old[4]||'');
      q.pergunta=updated.pergunta;
      q.alternativas=updated.alternativas.slice();
      q.correta=updated.correta;
      if(!customHint)q.dica_texto=updated.dica_texto;
    });
  });
  return db;
}
// Também corrige cópias antigas de perguntas químicas dentro de predefinições salvas.
function migrateChemistryPresets(pre){
  const modes=new Set(['1º ano','2º ano','3º ano','Coffee Lovers']);
  const grouped={};
  Object.values(pre||{}).forEach(p=>{
    (Array.isArray(p?.perguntas)?p.perguntas:[]).forEach(q=>{
      const mode=modes.has(q?._mode)?q._mode:p?.modo;
      if(!modes.has(mode))return;
      (grouped[mode]??={perguntas:[]}).perguntas.push(q);
    });
  });
  migrateChemistryAnswerKeys(migrateChemistryRevision(grouped));
  return pre;
}
function applyBuiltInContentFixes(db){
  const mode8=db&&db['8º ano'];
  if(mode8&&Array.isArray(mode8.perguntas)){
    const isBuiltin=q=>String(q?.builtin_patch||'')==='8ano_more_comparatives_future_to_be_v1';
    mode8.perguntas.forEach(q=>{
      if(!isBuiltin(q))return;
      const text=String(q.pergunta||'');
      if(text==='Complete com o verbo to be no futuro: Tomorrow, I ___ at school early.'){
        q.pergunta='Complete com o verbo to be no futuro simples usando will: Tomorrow, I ___ at school early.';
        q.dica_texto='Nesta questão, use o futuro simples com will: will + be.';
      }else if(text==='Passe para o futuro usando o verbo to be: “She is tired today.” Use “tomorrow” na nova frase.'||text==='Reescreva em inglês: “She is tired today.” Use “tomorrow” e uma das formas de futuro: will be ou be going to.'){
        q.pergunta='Reescreva em inglês: “She is tired today.” Use “tomorrow” e uma das formas de futuro: will be ou be going to.';
        q.respostas_aceitas=["she'll be tired tomorrow",'she is going to be tired tomorrow',"she's going to be tired tomorrow"];
        q.dica_texto='Escolha uma das duas estruturas indicadas no enunciado e mantenha o adjetivo “tired”.';
      }else if(text==='Complete na forma negativa: They ___ at home tonight.'){
        q.pergunta='Complete no futuro simples com will, na forma negativa: They ___ at home tonight.';
        q.dica_texto="Nesta questão, use will na negativa: will not / won't + be.";
      }else if(text==='Qual pergunta com o verbo to be no futuro está correta?'){
        q.pergunta='Qual pergunta com o verbo to be no futuro simples usando will está correta?';
        q.dica_texto='Nesta questão, use a estrutura Will + sujeito + be... ?';
      }else if(text==='“Will you be at the party tomorrow?” está correta para perguntar se alguém estará em uma festa no futuro.'){
        q.pergunta='“Will you be at the party tomorrow?” está correta como pergunta no futuro simples com will.';
        q.dica_texto='Observe a estrutura do futuro simples: Will + sujeito + be + complemento.';
      }else if(text==='Traduza usando o verbo to be no futuro: “Nós estaremos felizes amanhã.”'||text==='Traduza para o inglês usando will be ou be going to: “Nós estaremos felizes amanhã.”'){
        q.pergunta='Traduza para o inglês usando will be ou be going to: “Nós estaremos felizes amanhã.”';
        q.respostas_aceitas=["we'll be happy tomorrow",'we are going to be happy tomorrow',"we're going to be happy tomorrow"];
        q.dica_texto='A frase pode ser formada com will be ou com are going to be. “Amanhã” indica o tempo.';
      }
      if(text==='Qual é o superlativo de “interesting”?'||text==='Qual é o superlativo de “interesting” em inglês?'){
        q.pergunta='Qual é o superlativo de “interesting” em inglês?';
        q.respostas_aceitas=['most interesting'];
      }else if(text==='Complete com o superlativo de “fast”: Leo is ___ of the three runners.'){
        q.respostas_aceitas=['fastest'];
      }else if(text==='Traduza usando comparativo de igualdade: “Ana é tão organizada quanto Bia.”'||text==='Traduza para o inglês usando comparativo de igualdade: “Ana é tão organizada quanto Bia.”'){
        q.pergunta='Traduza para o inglês usando comparativo de igualdade: “Ana é tão organizada quanto Bia.”';
        q.respostas_aceitas=['ana is as organised as bia'];
      }else if(text==='Una as ideias usando comparativo de superioridade: “A car is fast. A bicycle is slower.”'){
        q.respostas_aceitas=['a car is faster than the bicycle'];
      }else if(text==='Traduza usando comparativo de inferioridade: “Este livro é menos interessante que aquele.”'||text==='Traduza para o inglês usando comparativo de inferioridade: “Este livro é menos interessante que aquele.”'){
        q.pergunta='Traduza para o inglês usando comparativo de inferioridade: “Este livro é menos interessante que aquele.”';
        q.respostas_aceitas=['this book is less interesting than that book'];
      }
    });
  }
  const mode6=db&&db['6º ano'];
  if(mode6&&Array.isArray(mode6.perguntas)){
    mode6.perguntas.forEach(q=>{
      const text=String(q.pergunta||'');
      if(text==='The lamp is ___ the table.'){
        q.pergunta='According to the image, the lamp is ___ the table.';
        q.imagem_pergunta='./assets/questions/6ano_lamp_table.svg';
        q.dica_texto='Look carefully at the object and the table.';
      }else if(text==='The cat is ___ the chair.'){
        q.pergunta='According to the image, the cat is ___ the chair.';
        q.imagem_pergunta='./assets/questions/6ano_cat_chair.svg';
        q.dica_texto='Look at the cat and the chair.';
      }else if(text==='The school is ___ the bank and the park.'){
        q.pergunta='According to the image, the school is ___ the bank and the park.';
        q.imagem_pergunta='./assets/questions/6ano_school_between.svg';
        q.dica_texto='The school is in the middle of the bank and the park.';
      }
    });
  }
  return db;
}
function cleanRuntimeDB(db){
  Object.entries(db||{}).forEach(([mode,d])=>{
    if(!d)return;
    Object.keys(d.areas||{}).forEach(a=>{if(isTestAreaName(a))delete d.areas[a]});
    d.perguntas=(d.perguntas||[]).filter(q=>!isTestAreaName(q.area)&&!String(q.pergunta||'').trim().toLowerCase().startsWith('teste'));
    d.perguntas.forEach(q=>{q.materia=inferSubject(q,mode)});
    const savedSubjects=Array.isArray(d.materias)?d.materias:[];
    const questionSubjects=d.perguntas.map(q=>q.materia).filter(Boolean);
    d.materias=[...new Set([...savedSubjects,...questionSubjects].map(v=>String(v).trim()).filter(Boolean))];
  });
  return db;
}
function cleanRuntimePredefs(pre){
  const oldAreas=new Set(['Zero Conditional','First Conditional','Second Conditional','Facts & Opinions','Modal Verbs','Prefixes: Review']);
  const newNinthQuestions=DEFAULT_DBS['9º ano']?.perguntas||[];
  const newNinthAreas=Object.keys(DEFAULT_DBS['9º ano']?.areas||{});
  Object.values(pre||{}).forEach(p=>{
    if(!p)return;
    if(Array.isArray(p.areas))p.areas=p.areas.filter(a=>!isTestAreaName(a));
    if(Array.isArray(p.areas_selected))p.areas_selected=p.areas_selected.filter(a=>!isTestAreaName(a));
    if(Array.isArray(p.perguntas)){
      const legacy=p.perguntas.filter(q=>q&&inferSubject(q,p.modo||'')==='Inglês'&&oldAreas.has(String(q.area||'')));
      if(legacy.length){
        p.perguntas=p.perguntas.filter(q=>!legacy.includes(q));
        if(p.modo==='9º ano')p.perguntas.push(...JSON.parse(JSON.stringify(newNinthQuestions)));
        if(Array.isArray(p.areas_selected)){
          p.areas_selected=p.areas_selected.filter(area=>!oldAreas.has(area));
          if(p.modo==='9º ano')p.areas_selected=[...new Set([...p.areas_selected,...newNinthAreas])];
        }
      }
    }
  });
  return pre||{};
}
let DB=cleanRuntimeDB(applyBuiltInContentFixes(aplicarRevisao(migrateChemistryAnswerKeys(migrateChemistryRevision(mergeDefaultModes(load(DB_KEY,DEFAULT_DBS))))))),PRE=cleanRuntimePredefs(aplicarRevisaoPredefs(migrateChemistryPresets({...load(PRE_KEY,P.predefs||{}),...BUILTIN_PRESETS})));
save(DB_KEY,DB);save(PRE_KEY,PRE);const MODES=['6º ano','7º ano','8º ano','9º ano','1º ano','2º ano','3º ano','Coffee Lovers','Café com Ciência'],SUBJECTS=['Química','Biologia','Inglês'],TIMES=['1:00','1:30','2:00','2:30','3:00','3:30','4:00','4:30','5:00'],SPECIAL=new Set(['+5 pontos 1','+5 pontos 2','-5 pontos 1','-5 pontos 2']);const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));let current='intro',game=null,wheel={segments:[],angle:0,speed:0,anim:false,raf:null,spinAnimation:null},firstGame=true,timer=null,editingIndex=null,addEditDraftMode='Coffee Lovers';const bgm=new Audio(A['musicadefundo extendida (Remix).mp3']||''),okSound=new Audio(A['copoenchendo.mp3']||''),errSound=new Audio(A['copo quebrando.mp3']||'');bgm.loop=true;bgm.volume=.45;okSound.volume=.8;errSound.volume=.8;
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||JSON.parse(JSON.stringify(d))}catch(e){return JSON.parse(JSON.stringify(d))}}function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function resolveImageSource(value){const raw=String(value||'').trim();if(!raw)return'';if(/^data:|^blob:|^https?:|^\.\//i.test(raw))return raw;if(raw.startsWith('/'))return raw;if(A[raw])return A[raw];return raw}function hasQuestionHint(q){return !!(String(q?.dica_texto||'').trim()||String(q?.dica_imagem||'').trim())}function setAssets(root=document){$$('[data-a]',root).forEach(el=>{let n=el.dataset.a;if(el.tagName==='IMG'||el.tagName==='VIDEO')el.src=A[n]||'';else el.style.backgroundImage=`url("${A[n]||''}")`})}// Partidas antigas guardavam uma cópia de todas as perguntas e lotavam a memória do navegador.
(()=>{const h=load(HIST_KEY,[]);if(Array.isArray(h)&&h.some(s=>s&&s.preQs)){h.forEach(s=>{if(s)delete s.preQs});save(HIST_KEY,h)}})();
function viewportSize(){
  const vv=window.visualViewport;
  return {w:vv?vv.width:innerWidth,h:vv?vv.height:innerHeight};
}
function fit(){
  const {w,h}=viewportSize();
  const isTouch=matchMedia('(pointer: coarse)').matches||'ontouchstart'in window;
  const isPortrait=h>w;
  const forcePortrait=document.body.classList.contains('forcePortrait');
  const fitCredits=$('#credits')?.classList.contains('active')&&
    (innerWidth<=720||matchMedia('(pointer: coarse)').matches||(innerWidth<1100&&navigator.maxTouchPoints>0));
  const stableCredits=!!fitCredits&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches);
  const changedCreditsMode=document.body.classList.contains('creditsStable')!==stableCredits;
  document.body.classList.toggle('creditsFit',!!fitCredits);
  document.body.classList.toggle('creditsStable',stableCredits);
  const shouldScroll=!!(isTouch&&(forcePortrait||(!isPortrait&&w<1000))&&!fitCredits);

  // Em celular em pé, mantém um tamanho jogável, mas permite scroll/zoom.
  const rawScale=Math.min(w/1366,h/705);
  const s=fitCredits?Math.min(innerWidth/1366,innerHeight/705):shouldScroll?Math.max(rawScale,0.55):rawScale;

  const stage=$('#stage');
  const viewport=$('.viewport');
  const contentW=1366*s, contentH=705*s;

  let padX=shouldScroll?Math.max((w-contentW)/2,0):0;
  let padY=shouldScroll?Math.max((h-contentH)/2,0):0;

  // Portrait forçado: centraliza a parte visual superior do app.
  // Evita abrir com a home grudada no topo e um bloco preto grande embaixo.
  if(fitCredits){
    padX=Math.max((innerWidth-contentW)/2,0);
    padY=Math.max((innerHeight-contentH)/2,0);
    if(viewport){viewport.scrollLeft=0;viewport.scrollTop=0}
  }else if(forcePortrait&&isPortrait){
    padY=Math.max((h-contentH)/2,0);
  }

  stage.style.transform=`scale(${s})`;
  if(stableCredits){
    stage.style.setProperty('--credits-zoom',String(s));
    stage.style.setProperty('--credits-zoom-left',Math.round(padX)/s+'px');
    stage.style.setProperty('--credits-zoom-top',Math.round(padY)/s+'px');
  }
  if(changedCreditsMode&&$('#credits')?.classList.contains('active')&&creditFx.running){
    $('#credits').classList.toggle('cPlay',!stableCredits&&!creditsReducedMotion());
    creditFx.figs=[];
    wakeCreditsFrame();
  }
  stage.style.setProperty('--stage-left',(shouldScroll||fitCredits)?Math.round(padX)+'px':'0px');
  stage.style.setProperty('--stage-top',(shouldScroll||fitCredits)?Math.round(padY)+'px':'0px');
  stage.style.left=(shouldScroll||fitCredits)?Math.round(padX)+'px':'';
  stage.style.top=(shouldScroll||fitCredits)?Math.round(padY)+'px':'';

  document.body.classList.toggle('isTouch',!!isTouch);
  document.body.classList.toggle('isMobilePortrait',!!(isTouch&&isPortrait&&w<900));
  document.body.classList.toggle('isMobileLandscape',!!(isTouch&&!isPortrait&&w<1000));

  const spacer=$('#mobileScrollSpacer');
  if(spacer){
    if(viewport&&spacer.parentElement!==viewport)viewport.appendChild(spacer);
    spacer.style.width=shouldScroll?Math.ceil(contentW+padX*2)+'px':'1px';
    spacer.style.height=shouldScroll?Math.ceil(contentH+padY*2)+'px':'1px';
  }

  if(shouldScroll&&viewport){
    requestAnimationFrame(()=>{
      const maxX=viewport.scrollWidth-viewport.clientWidth;
      const maxY=viewport.scrollHeight-viewport.clientHeight;

      // Centraliza horizontalmente quando houver largura sobrando.
      if(maxX>2)viewport.scrollLeft=maxX/2;

      // No portrait, abre no topo da tela útil do app, sem jogar a home pra fora.
      // Se a tela ativa for a roleta, centraliza verticalmente melhor.
      const active=document.querySelector('.screen.active');
      const activeId=active?active.id:'';
      if(maxY>2){
        viewport.scrollTop=maxY/2;
      }else{
        viewport.scrollTop=0;
      }
    });
  }

  const ov=$('#mobileRotateOverlay');
  if(ov)ov.classList.toggle('show',!!(isTouch&&isPortrait&&w<900&&!forcePortrait));
}
addEventListener('resize',fit);
addEventListener('orientationchange',()=>setTimeout(fit,250));
if(window.visualViewport)visualViewport.addEventListener('resize',fit);
fit();setAssets();
function tagButtonAssetNames(){
  const reverse=new Map(Object.entries(A).map(([k,v])=>[v,k]));
  document.querySelectorAll('button img,.kbtn img').forEach(img=>{
    const name=reverse.get(img.getAttribute('src'))||reverse.get(img.src);
    if(name&&!img.dataset.assetName)img.dataset.assetName=name;
  });
}
tagButtonAssetNames();
setTimeout(tagButtonAssetNames,300);
function show(id){const refit=id==='credits'||current==='credits';if(current==='credits'&&id!=='credits')stopCredits();current=id;$$('.screen').forEach(s=>s.classList.toggle('active',s.id===id)); if(id==='home')renderHome(); if(id==='list')renderList(); if(id==='addedit')renderAddEdit(); if(id==='predef')renderPredef(); if(id==='history')renderHistory(); if(refit)fit();if(id==='credits')renderCredits();}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200)}function closePopup(){clearInterval(timer);timer=null;const ov=$('#overlay');ov.onclick=null;ov.classList.remove('show');$('#popupHost').innerHTML=''}function popup(html,w=820,h=520,bg='popup genérico HD.png',closeOnOutside=false){const host=$('#popupHost'),ov=$('#overlay');host.innerHTML=`<div class="popup" style="width:${w}px;height:${h}px;background-image:url('${A[bg]||''}')"><div class="popupInner">${html}</div></div>`;ov.onclick=closeOnOutside?e=>{if(e.target===ov)closePopup()}:null;ov.classList.add('show');return $('.popupInner',host)}
function imgBtn(parent,id,name,x,y,w,h,cb,hover){const blank='./assets/embedded/transparent-pixel.gif';const b=document.createElement('button');b.id=id||'';b.className='kbtn';b.style.left=x+'px';b.style.bottom=y+'px';b.style.width=w+'px';b.style.height=h+'px';const im=document.createElement('img');im.src=A[name]||blank;b.appendChild(im);if(hover){b.onmouseenter=()=>im.src=A[hover]||A[name]||blank;b.onmouseleave=()=>im.src=A[name]||blank;b.onmousedown=()=>im.src=A[hover]||A[name]||blank;b.onmouseup=()=>im.src=A[hover]||A[name]||blank;}b.onclick=cb;parent.appendChild(b);return b}
function textImgBtn(name,text,cb){return `<button class="stdBtn" style="background-image:url('${A[name]||''}');width:100%">${esc(text)}</button>`}
function fitSelectText(target){const head=target?.classList?.contains('selHead')?target:$('.selHead',target);if(!head)return;const wrap=head.closest('.kselect');const width=wrap?.clientWidth||head.clientWidth||180;const id=wrap?.id||'';let size=width>=240?20:width>=200?18:16;if(id==='spinner_equipes'||id==='spinner_tempo'||id==='spinner_game_mode'||id==='listMode'||id==='listArea'||id==='listDiff'||id==='preSel'||id==='preMode'||id==='preArea'||id==='preDiff')size=34;else if(id==='spinner_predefinicao')size=24;head.style.fontSize=size+'px';head.style.letterSpacing='0';head.style.whiteSpace='nowrap';head.style.overflow='hidden';head.style.textOverflow='ellipsis';let min=(id.startsWith('spinner_')||id==='listMode'||id==='listArea'||id==='listDiff'||id==='preSel'||id==='preMode'||id==='preArea'||id==='preDiff')?18:12;let tries=0;while(head.scrollWidth>head.clientWidth-6&&size>min&&tries<24){size-=1;head.style.fontSize=size+'px';tries++;}}
function fitSelectOptions(selectEl){if(!selectEl)return;const id=selectEl.id||'';let base=(id==='listMode'||id==='listArea'||id==='listDiff'||id==='preSel'||id==='preMode'||id==='preArea'||id==='preDiff')?34:20;$('.selOpts',selectEl)?.querySelectorAll?.('.selOpt')?.forEach(opt=>{let size=base;opt.style.fontSize=size+'px';opt.style.padding='0 10px';opt.style.whiteSpace='nowrap';opt.style.overflow='hidden';opt.style.textOverflow='ellipsis';let tries=0;while(opt.scrollWidth>opt.clientWidth-6&&size>16&&tries<24){size-=1;opt.style.fontSize=size+'px';tries++;}})}
function makeSelect(parent,id,values,text,x,y,w,h,bg='botao generico telainicial.png',hover='botao generico telainicial_hover.png',onchange){const div=document.createElement('div');div.className='kselect';div.id=id;div.style.left=x+'px';div.style.bottom=y+'px';div.style.width=w+'px';div.style.height=h+'px';div.dataset.value=text;div.tabIndex=0;div.setAttribute('role','combobox');div.setAttribute('aria-haspopup','listbox');div.setAttribute('aria-expanded','false');div.innerHTML=`<div class="selHead" style="background-image:url('${A[bg]||''}')">${esc(text)}</div><div class="selOpts" role="listbox">${values.map(v=>`<div class="selOpt" role="option" style="background-image:url('${A[bg]||''}')" data-v="${esc(v)}">${esc(v)}</div>`).join('')}</div>`;const head=$('.selHead',div),opts=$('.selOpts',div);const close=()=>{div.classList.remove('open','openUp');div.setAttribute('aria-expanded','false')};const positionOpts=()=>{const stageRect=($('#stage')?.getBoundingClientRect?.())||{top:0,bottom:window.innerHeight};const rect=div.getBoundingClientRect();const desired=Math.min(Math.max(values.length*48,48),260);const margin=8;const spaceBelow=Math.max(0,stageRect.bottom-rect.bottom-margin);const spaceAbove=Math.max(0,rect.top-stageRect.top-margin);const forceUp=div.dataset.forceUp==='true';const openUp=forceUp?(spaceAbove>=96||spaceAbove>=spaceBelow):(spaceBelow<Math.min(160,desired)&&spaceAbove>spaceBelow);div.classList.toggle('openUp',openUp);const preferredSpace=openUp?spaceAbove:spaceBelow;const fallbackSpace=openUp?spaceBelow:spaceAbove;const available=Math.max(96,Math.min(desired,(preferredSpace||fallbackSpace)||desired));opts.style.maxHeight=available+'px'};const open=()=>{positionOpts();$$('.kselect.open').forEach(o=>{if(o!==div){o.classList.remove('open','openUp');o.setAttribute('aria-expanded','false')}});div.classList.add('open');div.setAttribute('aria-expanded','true');requestAnimationFrame(positionOpts)};const toggle=()=>div.classList.contains('open')?close():open();head.onmouseenter=()=>head.style.backgroundImage=`url('${A[hover]||A[bg]||''}')`;head.onmouseleave=()=>head.style.backgroundImage=`url('${A[bg]||''}')`;head.onclick=e=>{e.stopPropagation();toggle()};div.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}else if(e.key==='Escape'){close()}};$$('.selOpt',div).forEach(o=>o.onclick=e=>{e.stopPropagation();div.dataset.value=o.dataset.v;head.textContent=o.dataset.v;fitSelectText(div);close();onchange&&onchange(o.dataset.v,div)});const aoRedimensionar=()=>{if(!div.isConnected){window.removeEventListener('resize',aoRedimensionar);return}fitSelectText(div);fitSelectOptions(div);if(div.classList.contains('open'))positionOpts()};window.addEventListener('resize',aoRedimensionar);parent.appendChild(div);fitSelectText(div);fitSelectOptions(div);return div}document.addEventListener('click',()=>$$('.kselect.open').forEach(o=>{o.classList.remove('open','openUp');o.setAttribute('aria-expanded','false')}));
function getSel(id){return $('#'+id)?.dataset.value||''}function setSel(id,v){const el=$('#'+id);if(!el)return;el.dataset.value=v;$('.selHead',el).textContent=v;fitSelectText(el)}function modeDB(m){return DB[m]||DB['Coffee Lovers']}function subjectOf(q,mode=''){return inferSubject(q,mode)}function subjectOptions(mode){let d=modeDB(mode),saved=Array.isArray(d.materias)?d.materias:[],found=[...new Set((d.perguntas||[]).map(q=>subjectOf(q,mode)).filter(Boolean))];return[...new Set([...SUBJECTS,...saved,...found].map(v=>String(v).trim()).filter(Boolean))]}function defaultSubjectForMode(mode){let found=[...new Set((modeDB(mode).perguntas||[]).map(q=>subjectOf(q,mode)).filter(Boolean))];return found.length===1?found[0]:(['6º ano','7º ano','8º ano','9º ano'].includes(mode)?'Inglês':'Química')}function diffs(m){return (modeDB(m).dificuldades||['Fácil','Médio','Difícil']).map(d=>String(d))}function parseTime(t){let [m,s]=t.split(':').map(Number);return m*60+s}function diffNorm(d){let s=String(d||'').toLowerCase();if(s==='1'||s==='fácil'||s==='facil')return'fácil';if(s==='2'||s==='médio'||s==='medio')return'médio';if(s==='3'||s==='difícil'||s==='dificil')return'difícil';return s}function pts(d){return {'fácil':15,'médio':20,'difícil':30}[diffNorm(d)]||15}function effectivePts(d,usedHint=false){return usedHint?Math.max(1,Math.round(pts(d)*0.85)):pts(d)}function rgba(c,a=1){if(!Array.isArray(c))return`rgba(80,80,80,${a})`;return`rgba(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)},${c[3]??a})`}function hex(c){if(!Array.isArray(c))return'#ffffff';return '#'+c.slice(0,3).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}function fromHex(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255,1]}
function renderIntro(){const cont=$('#introContent');cont.innerHTML='';let p=POS.intro||{};imgBtn(cont,'btn_config','configurar.png',p.btn_config?.[0]??1133,p.btn_config?.[1]??577,90,90,()=>show('home'),'configurar_hover.png');imgBtn(cont,'btn_instrucoes','instruções.png',p.btn_instrucoes?.[0]??273,p.btn_instrucoes?.[1]??29,256,80,showInstructions,'instruções_hover.png');imgBtn(cont,'btn_comecar','começar.png',p.btn_comecar?.[0]??553,p.btn_comecar?.[1]??129,220,60,openModePopup,'começar_hover.png');imgBtn(cont,'btn_creditos','créditos.png',p.btn_creditos?.[0]??870,p.btn_creditos?.[1]??41,179.2,56,()=>show('credits'),'créditos_hover.png')}
// DS_ROULETTE_SEQUENCE_V1: wait for the actual end of each cinematic.
function playRouletteCinematic(video,source,onDone){
  const stage=$('#stage');
  const oldInert=stage?.inert||false;
  if(stage)stage.inert=true;
  document.body.classList.add('rouletteCinematic');
  let done=false,watchdog=0,lastTime=-1,lastProgress=Date.now();
  const finish=(reason)=>{
    if(done)return;
    done=true;
    clearInterval(watchdog);
    video?.removeEventListener('ended',onEnded);
    video?.removeEventListener('error',onError);
    video?.removeEventListener('timeupdate',onProgress);
    if(video)try{video.pause()}catch(_){}
    if(reason!=='ended')console.warn('Video da roleta indisponivel:',reason);
    if(stage)stage.inert=oldInert;
    document.body.classList.remove('rouletteCinematic');
    onDone();
  };
  const onEnded=()=>finish('ended');
  const onError=()=>finish('erro de reproducao');
  const onProgress=()=>{
    if(!video)return;
    if(video.currentTime!==lastTime){lastTime=video.currentTime;lastProgress=Date.now()}
  };
  if(!video||!source){finish('arquivo de video ausente');return}
  video.addEventListener('ended',onEnded);
  video.addEventListener('error',onError);
  video.addEventListener('timeupdate',onProgress);
  video.muted=true;
  video.loop=false;
  video.playsInline=true;
  video.preload='auto';
  video.style.opacity='1';
  video.src=source;
  watchdog=setInterval(()=>{
    if(document.hidden){lastProgress=Date.now();return}
    if(video.ended){onEnded();return}
    onProgress();
    if(Date.now()-lastProgress>45000)finish('sem progresso de reproducao por 45 segundos');
  },1000);
  try{
    const playing=video.play();
    if(playing&&typeof playing.catch==='function')playing.catch(()=>finish('reproducao recusada'));
  }catch(error){finish('falha ao iniciar video')}
}
function bootIntro(){
  const content=$('#introContent');
  content.inert=true;
  content.setAttribute('aria-hidden','true');
  content.style.opacity='0';
  content.style.visibility='hidden';
  content.style.pointerEvents='none';
  renderIntro();
  $('#introBg').src=A['introdu\u00e7\u00e3o cartoon.jpg']||'';
  const video=$('#introVideo');
  playRouletteCinematic(video,A['introdu\u00e7\u00e3o.mp4']||'',()=>{
    if(video)video.style.opacity='0';
    $('#intro').classList.add('introReady');                  // acende as luzes alinhadas à imagem estática
    content.style.visibility='visible';
    content.style.pointerEvents='';
    content.style.opacity='1';
    content.inert=false;
    content.removeAttribute('aria-hidden');
  });
}
function showInstructions(){popup(`<img src="${A['cardinstruções.png']||''}" style="width:100%;height:100%;object-fit:contain">`,500,700,'fundotransparente.png',true)}
function openModePopup(){
  let m=popup(`<div style="position:absolute;right:56px;top:46px;width:670px;height:360px"><div id="modeBox" style="position:relative;width:670px;height:360px"></div></div>`,1229,458,'iniciarintrodução.png'),box=$('#modeBox',m);
  const selBg='botao generico iniciarintrodução.png',selHover='botao generico iniciarintrodução_hover.png';
  const s1=makeSelect(box,'introMode',MODES,'Clique para escolher',0,0,594,50,selBg,selHover);s1.style.left='28px';s1.style.top='8px';s1.style.bottom='auto';
  const s2=makeSelect(box,'introEq',['2','3','4','5','6','7','8'],'2',0,0,594,50,selBg,selHover);s2.style.left='28px';s2.style.top='83px';s2.style.bottom='auto';
  const s3=makeSelect(box,'introTime',TIMES,'1:00',0,0,594,50,selBg,selHover);s3.style.left='28px';s3.style.top='158px';s3.style.bottom='auto';
  let row=document.createElement('div');row.style.cssText='position:absolute;left:88px;top:254px;width:430px;height:60px;display:flex;gap:28px';
  row.innerHTML=`<button id="introConfirm" class="stdBtn" style="width:200px">Confirmar</button><button id="introCancel" class="stdBtn" style="width:200px">Cancelar</button>`;
  box.appendChild(row);
  $('#introConfirm').onclick=()=>{
    const mode=getSel('introMode'), eq=getSel('introEq')||'2', time=getSel('introTime')||'1:00';
    if(mode==='Clique para escolher'||!mode){msg('Erro','Por favor, escolha um modo de jogo!');return}
    closePopup();
    show('home');
    setSel('spinner_game_mode',mode);
    setSel('spinner_equipes',eq);
    setSel('spinner_tempo',time);
    setTimeout(()=>startFilterPopup(),0);
  };
  $('#introCancel').onclick=closePopup;
}
let teacherPresetObserver;
function renderHome(){teacherPresetObserver?.disconnect();const c=$('#homeControls');c.innerHTML='';let p=POS.home||{};makeSelect(c,'spinner_game_mode',MODES,'Escolher',p.spinner_game_mode?.[0]??872,p.spinner_game_mode?.[1]??415,180,80);makeSelect(c,'spinner_equipes',['2','3','4','5','6','7','8'],'2',p.spinner_equipes?.[0]??871,p.spinner_equipes?.[1]??625,180,80);makeSelect(c,'spinner_tempo',TIMES,'1:00',p.spinner_tempo?.[0]??871,p.spinner_tempo?.[1]??520,180,80);const homePredefSel=makeSelect(c,'spinner_predefinicao',['Predefinições',...Object.keys(PRE)],'Escolher Predefinição',p.spinner_predefinicao?.[0]??50,p.spinner_predefinicao?.[1]??50,250,60,'botao generico telainicial.png','botao generico telainicial_hover.png',n=>{if(n!=='Escolher Predefinição')openPredefStart(n)});homePredefSel.dataset.forceUp='true';imgBtn(c,'btn_iniciar','iniciar jogo.png',p.btn_iniciar?.[0]??761,p.btn_iniciar?.[1]??275,237.5,95,startFilterPopup,'iniciar jogo_hover.png');imgBtn(c,'btn_volume','volume.png',p.btn_volume?.[0]??1200,p.btn_volume?.[1]??600,90,90,openVolume,'volume_hover.png');imgBtn(c,'btn_adicionar','adicionar perguntas.png',p.btn_adicionar?.[0]??335,p.btn_adicionar?.[1]??275,237.5,95,()=>{editingIndex=null;show('addedit')},'adicionar perguntas_hover.png');imgBtn(c,'btn_listar','listar perguntas.png',p.btn_listar?.[0]??761,p.btn_listar?.[1]??175,237.5,95,()=>show('list'),'listar perguntas_hover.png');imgBtn(c,'btn_voltar','setavoltar.png',p.btn_voltar?.[0]??99,p.btn_voltar?.[1]??586,180,80,()=>show('intro'),'setavoltar_hover.png');imgBtn(c,'btn_predefinicoes','predefinições.png',p.btn_predefinicoes?.[0]??335,p.btn_predefinicoes?.[1]??175,237.5,95,()=>show('predef'),'predefinições_hover.png');imgBtn(c,'btn_historico','historico.png',p.btn_historico?.[0]??1050,p.btn_historico?.[1]??45,237.5,95,()=>show('history'),'historico_hover.png');
  const teacher=document.createElement('button');
  teacher.type='button';teacher.id='teacherSkipSettings';teacher.className='teacherSkipSettings';
  teacher.textContent=PROF.atual()?.nome||(PROF.existe()?'Entrar como professor':'Criar conta de professor');teacher.onclick=()=>PROF.abrir();c.appendChild(teacher);
  const presetHead=$('.selHead',homePredefSel);
  const normal=A['botao generico telainicial.png'],hover=A['botao generico telainicial_hover.png']||normal;
  const setTeacherFace=(src)=>{teacher.style.backgroundImage=`url("${src||''}")`};
  setTeacherFace(normal);
  teacher.onpointerenter=event=>{if(event.pointerType==='mouse')setTeacherFace(hover)};
  teacher.onpointerleave=()=>setTeacherFace(normal);
  const placeTeacher=()=>{
    const box=homePredefSel.style; // valores finais, sem pegar o meio da animação
    if(!parseFloat(box.top)||!box.left||box.left==='auto')return;
    teacher.style.left=box.left;
    teacher.style.top=`calc(${box.top} + ${box.height} + 10px)`;
    teacher.style.width=box.width;
    teacher.style.height=box.height;
    teacher.style.fontSize=(teacher.textContent.length>18?18:22)+'px';
  };
  placeTeacher();
  teacherPresetObserver=new MutationObserver(placeTeacher);
  teacherPresetObserver.observe(homePredefSel,{attributes:true,attributeFilter:['style']});
  teacherPresetObserver.observe(presetHead,{attributes:true,attributeFilter:['style']});
}
function openVolume(){let m=popup(`<div style="display:flex;flex-direction:column;gap:14px;padding:20px"><label class="label" for="ms">Música: <span id="mv">${bgm.volume.toFixed(2)}</span></label><input id="ms" type="range" min="0" max="1" step=".01" value="${bgm.volume}"><label class="label" for="es">Efeitos: <span id="ev">${okSound.volume.toFixed(2)}</span></label><input id="es" type="range" min="0" max="1" step=".01" value="${okSound.volume}"><button id="playM" class="stdBtn" style="background-image:url('${A['botao generico popup generico.png']}')">Tocar música</button><button id="ok" class="stdBtn" style="background-image:url('${A['botao generico popup generico.png']}')">OK</button></div>`,400,300);$('#ms').oninput=e=>{$('#mv').textContent=(bgm.volume=+e.target.value).toFixed(2)};$('#es').oninput=e=>{okSound.volume=errSound.volume=+e.target.value;$('#ev').textContent=okSound.volume.toFixed(2)};$('#playM').onclick=()=>bgm.play().catch(()=>{});$('#ok').onclick=closePopup}
function msg(title,message,after){let m=popup(`<div style="display:flex;flex-direction:column;height:100%;align-items:center;justify-content:center;gap:28px"><div class="label" style="font-size:24px;text-align:center">${esc(message)}</div><button id="msgOk" class="stdBtn" style="background-image:url('${A['botao generico popup generico.png']}');width:240px">OK</button></div>`,820,360);$('#msgOk').onclick=()=>{closePopup();after&&after()}}
function startFilterPopup(){
  let mode=getSel('spinner_game_mode');
  if(!MODES.includes(mode)){msg('Modo de jogo','Selecione um modo de jogo antes de iniciar.');return}
  let data=modeDB(mode),areas=Object.keys(data.areas||{}).filter(a=>SPECIAL.has(a)||(data.perguntas||[]).some(q=>q.area===a)),difs=data.dificuldades||['Fácil','Médio','Difícil'];
  let subjects=subjectOptions(mode),counts=Object.fromEntries(subjects.map(sub=>[sub,(data.perguntas||[]).filter(q=>subjectOf(q,mode)===sub).length]));
  let html=`<div class="filterPopupRoot filterPopupWithSubjects">
    <div id="filterTitle" class="filterTitle editableLayout">Selecione as Áreas e Dificuldades</div>
    <div id="filterAreaLabel" class="filterLabel editableLayout">Áreas:</div>
    <div id="areaChecks" class="scroll kvScroll filterScroll editableLayout">${areas.slice().reverse().map(a=>`<label class="checkRow filterCheck" data-area="${esc(a)}"><input type="checkbox" checked value="${esc(a)}"><span>${esc(a)}</span></label>`).join('')}<div class="filterEndSpacer"></div></div>
    <div id="filterDiffLabel" class="filterLabel editableLayout">Dificuldades:</div>
    <div id="diffChecks" class="scroll kvScroll filterScroll editableLayout">${difs.slice().reverse().map(d=>`<label class="checkRow filterCheck"><input type="checkbox" checked value="${esc(diffNorm(d))}"><span>${esc(d)}</span></label>`).join('')}<div class="filterEndSpacer"></div></div>
    <div id="filterSubjectBox" class="subjectFilterBox">
      <div class="subjectFilterTitle">Matérias <small>(opcional: nenhuma = todas; várias = mista)</small></div>
      <div id="subjectChecks" class="subjectChecks">${subjects.map(sub=>`<label class="subjectChip ${counts[sub]===0?'isEmpty':''}" title="${counts[sub]} perguntas nesta série"><input type="checkbox" value="${esc(sub)}" ${counts[sub]===0?'disabled':''}><span>${esc(sub)} <b>${counts[sub]}</b></span></label>`).join('')}</div>
      <div id="subjectSummary" class="subjectSummary">Todas as matérias disponíveis</div>
    </div>
    <button id="gameStartBtn" class="stdBtn filterBtn subjectStartBtn">Iniciar</button>
    <button id="gameCancelBtn" class="stdBtn filterBtn subjectCancelBtn">Cancelar</button>
  </div>`;
  popup(html,1093,620,'popup generico 2.png');
  const selectedSubjects=()=>$$('#subjectChecks input:checked').map(i=>i.value);
  const refreshSubjects=()=>{
    let ss=selectedSubjects();
    let sum=$('#subjectSummary');
    if(sum)sum.textContent=ss.length===0?'Todas as matérias disponíveis':ss.length===1?`Matéria: ${ss[0]}`:`Modo misto: ${ss.join(' + ')}`;
    $$('#areaChecks .filterCheck').forEach(row=>{
      let area=row.dataset.area,inp=$('input',row);
      if(SPECIAL.has(area)){row.style.display='flex';return}
      let ok=ss.length===0||(data.perguntas||[]).some(q=>q.area===area&&ss.includes(subjectOf(q,mode)));
      row.style.display=ok?'flex':'none';
      if(!ok&&inp)inp.checked=false;
      if(ok&&inp&&!inp.dataset.userChanged)inp.checked=true;
    });
  };
  $$('#areaChecks input').forEach(i=>i.onchange=()=>{i.dataset.userChanged='1'});
  $$('#subjectChecks input').forEach(i=>i.onchange=refreshSubjects);
  refreshSubjects();
  $('#gameStartBtn').onclick=()=>{
    let sa=$$('#areaChecks input:checked').map(i=>i.value).reverse(),sd=$$('#diffChecks input:checked').map(i=>i.value),ss=selectedSubjects();
    if(!sa.length){closePopup();msg('Erro','Selecione pelo menos uma área com perguntas disponíveis.');return}
    if(!sd.length){closePopup();msg('Erro','Selecione pelo menos uma dificuldade.');return}
    let playable=(data.perguntas||[]).some(q=>sa.includes(q.area)&&sd.includes(diffNorm(q.dificuldade))&&(!ss.length||ss.includes(subjectOf(q,mode))));
    if(!playable){closePopup();msg('Sem perguntas','Não há perguntas que combinem série, matéria, área e dificuldade selecionadas.');return}
    closePopup();setupGame(mode,parseInt(getSel('spinner_equipes')||'2'),parseTime(getSel('spinner_tempo')||'1:00'),sa,sd,ss,null)
  };
  $('#gameCancelBtn').onclick=closePopup;
}

function openPredefStart(n){let pd=PRE[n];if(!pd){msg('Erro','Predefinição não encontrada.');return}let m=popup(`<div class="predefStartPopup"><div class="predefStartTitle">${esc(n)}</div><div class="label predefStartLabel">Selecione o tempo:</div><div id="pdTimeBox" class="predefStartSelectBox"></div><div class="label predefStartLabel">Selecione o número de equipes:</div><div id="pdEqBox" class="predefStartSelectBox"></div><div class="predefStartActions"><button id="pdStart" class="stdBtn" style="flex:1;background-image:url('${A['botao generico popup generico.png']}')">Iniciar Jogo</button><button id="pdCancel" class="stdBtn" style="flex:1;background-image:url('${A['botao generico popup generico.png']}')">Cancelar</button></div><div class="predefStartFootnote">Usar dica reduz a pontuação da questão para 85% do valor original.</div></div>`,440,455);makeSelect($('#pdTimeBox'), 'pdTime', TIMES, '1:00',0,0,360,50,'botao generico popup generico.png','botao generico popup generico.png');makeSelect($('#pdEqBox'), 'pdEq',['2','3','4','5','6','7','8'],'2',0,0,360,50,'botao generico popup generico.png','botao generico popup generico.png');$('#pdCancel').onclick=closePopup;$('#pdStart').onclick=()=>{let timeValue=getSel('pdTime')||'1:00',eqValue=parseInt(getSel('pdEq')||'2',10);let qs=Array.isArray(pd.perguntas)?pd.perguntas:[];if(!qs.length){msg('Erro','Essa predefinição não possui perguntas.');return}let presetAreas=Array.isArray(pd.areas_selected)?pd.areas_selected:[];let areas=[...new Set([...qs.map(q=>q.area),...presetAreas].filter(Boolean))],ds=[...new Set(qs.map(q=>diffNorm(q.dificuldade)).filter(Boolean))],subjects=[...new Set(qs.map(q=>subjectOf(q,pd.modo||'')).filter(Boolean))];closePopup();setupGame(pd.modo||'Coffee Lovers',Number.isFinite(eqValue)?eqValue:2,parseTime(timeValue||'1:00'),areas,ds.length?ds:['fácil','médio','difícil'],subjects,qs)}}
function setupGame(mode,teams,timeLimit,areas,difs,subjects,preQs){
  if(!MODES.includes(mode)){
    game=null;
    msg('Modo de jogo','Selecione um modo de jogo válido antes de iniciar.');
    return;
  }
  game={
    id:'s'+Date.now(),
    game_mode:mode,
    professor_id:PROF.atual()?.id||'',
    num_teams:teams,
    time_limit_secs:timeLimit,
    areas_selected:areas,
    difficulties_selected:difs,
    subjects_selected:Array.isArray(subjects)?subjects:[],
    scores:Array(teams).fill(0),
    current_team:0,
    rounds:[],
    used_questions:[],
    started_at:new Date().toLocaleString('pt-BR'),
    started_at_ms:Date.now(),
    preQs
  };
  game.areas_selected=sanitizeAreasForGame(game.areas_selected);
  if(!game.areas_selected.some(a=>!SPECIAL.has(a))){
    game=null;
    msg('Sem perguntas','Não há perguntas disponíveis para as áreas e dificuldades selecionadas.');
    return;
  }
  buildWheel();
  if(!wheel.segments.length){
    game=null;
    msg('Sem perguntas','Não há áreas com perguntas disponíveis para montar a roleta.');
    return;
  }
  renderScore();
  // Prepara a textura da roda e pede a decodificação do fundo ainda fora da tela.
  // No primeiro jogo isso acontece durante o vídeo de transição, escondendo o custo
  // inicial de rasterização/decodificação em tablets.
  drawWheel(true);
  const gameBg=$('#game .bg');
  if(gameBg&&typeof gameBg.decode==='function')gameBg.decode().catch(()=>{});
  if(firstGame){
    firstGame=false;
    show('transition');
    const video=$('#transitionVideo');
    playRouletteCinematic(video,A['transi\u00e7\u00e3o roleta.mp4']||'',()=>{
      if(current==='transition')show('game');
    });
  }else{
    show('game');
  }
  $('#instruction').style.display='block'
}
function questionKey(q){
  return String((q&&q.materia)||'')+'||'+String((q&&q.area)||'')+'||'+String((q&&q.dificuldade)||'')+'||'+String((q&&q.pergunta)||'')+'||'+((q&&q.alternativas)||[]).join('|')
}
function questionType(q){
  const raw=String(q?.tipo||'objetiva').trim().toLocaleLowerCase('pt-BR').replace(/[\s-]+/g,'_');
  if(raw==='discursiva')return 'discursiva';
  if(['verdadeiro_falso','verdadeiro_ou_falso','vf','v_f','true_false','truefalse'].includes(raw))return 'verdadeiro_falso';
  return 'objetiva';
}
function questionTypeLabel(qOrType){
  const type=typeof qOrType==='string'?questionType({tipo:qOrType}):questionType(qOrType);
  if(type==='discursiva')return 'Discursiva';
  if(type==='verdadeiro_falso')return 'Verdadeiro ou Falso';
  return 'Objetiva';
}
function trueFalseCorrect(q){
  if(typeof q?.correta_vf==='boolean')return q.correta_vf;
  if(typeof q?.correta==='boolean')return q.correta;
  const raw=String(q?.correta_vf??q?.resposta_correta_vf??'').trim().toLocaleLowerCase('pt-BR');
  if(['verdadeiro','true','v','1'].includes(raw))return true;
  if(['falso','false','f','0'].includes(raw))return false;
  return null;
}
function normalizeDiscursiveAnswer(value){
  return String(value??'')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .toLocaleLowerCase('pt-BR')
    .replace(/\bwon['’]t\b/g,'will not')
    .replace(/\bcan['’]t\b/g,'cannot')
    .replace(/\b(isn|aren|wasn|weren|don|doesn|didn|couldn|wouldn|shouldn)['’]t\b/g,(_,verb)=>({isn:'is not',aren:'are not',wasn:'was not',weren:'were not',don:'do not',doesn:'does not',didn:'did not',couldn:'could not',wouldn:'would not',shouldn:'should not'}[verb]))
    .replace(/\b([a-z]+)['’]ll\b/g,'$1 will')
    .replace(/\b([a-z]+)['’]re\b/g,'$1 are')
    .replace(/\b(hasn|haven|hadn|mustn)['’]t\b/g,(_,v)=>v.slice(0,-1)+' not')
    .replace(/\bi['’]m\b/g,'i am')
    .replace(/\b([a-z]+)['’]ve\b/g,'$1 have')
    .replace(/\b(she|he|it|there|that|what|where|who)['’]s\b/g,'$1 is')
    .replace(/[^a-z0-9]+/g,'');
}

// Equivalências conceituais PT-BR ↔ EN para respostas discursivas.
// A ideia é aceitar o nome do conceito nos dois idiomas sem transformar
// exercícios que exigem uma frase específica em respostas livres demais.
const DISC_EQUIV_GROUPS=[
  ['simple future','future simple','futuro simples','will','future with will','futuro com will'],
  ['be going to','going to','future with going to','futuro com going to','futuro com be going to'],
  ['immediate future','futuro imediato'],
  ['future continuous','continuous future','futuro continuo'],
  ['future perfect','perfect future','futuro perfeito'],
  ['comparative','comparativo'],
  ['comparative of equality','equality comparative','comparativo de igualdade'],
  ['comparative of superiority','superiority comparative','comparativo de superioridade'],
  ['comparative of inferiority','inferiority comparative','comparativo de inferioridade'],
  ['superlative','superlativo'],
  ['simple present','present simple','presente simples'],
  ['present continuous','continuous present','presente continuo'],
  ['simple past','past simple','passado simples'],
  ['past continuous','continuous past','passado continuo'],
  ['regular verb','regular verbs','verbo regular','verbos regulares'],
  ['irregular verb','irregular verbs','verbo irregular','verbos irregulares'],
  ['modal verb','modal verbs','verbo modal','verbos modais'],
  ['zero conditional','conditional zero','0 conditional','condicional zero','condicional 0'],
  ['first conditional','1st conditional','conditional one','conditional 1','1 conditional','primeiro condicional','condicional 1'],
  ['second conditional','2nd conditional','conditional two','conditional 2','2 conditional','segundo condicional','condicional 2'],
  ['fact','fato'],
  ['opinion','opiniao'],
  ['prefix','prefixo'],
  ['true','verdadeiro'],
  ['false','falso'],
  ['to be','ser ou estar','ser e estar','verbo ser ou estar','verbo ser e estar'],
  ['stove','cooker'],
  ['refrigerator','fridge'],
  ['in','inside','dentro','dentro de'],
  ['on','sobre','em cima','em cima de'],
  ['out','outside','fora'],
  ['under','below','embaixo','embaixo de','abaixo','abaixo de'],
  ['above','acima','acima de'],
  ['behind','atras','atras de'],
  ['in front of','na frente de'],
  ['next to','beside','ao lado','ao lado de'],
  ['between','entre'],
  ['near','perto','perto de'],
  ['yes','sim'],
  ['no','nao']
];
const DISC_EQUIV_LOOKUP=(()=>{
  const map=new Map();
  DISC_EQUIV_GROUPS.forEach((group,index)=>{
    const key='@eq'+index;
    group.forEach(v=>map.set(normalizeDiscursiveAnswer(v),key));
  });
  return map;
})();
function canonicalDiscursiveAtom(value){
  const compact=normalizeDiscursiveAnswer(value);
  return DISC_EQUIV_LOOKUP.get(compact)||compact;
}
function normalizedDiscursiveText(value){
  return String(value??'')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .toLocaleLowerCase('pt-BR')
    .replace(/[“”‘’]/g,"'")
    .replace(/\s+/g,' ')
    .trim();
}
function splitDiscursiveList(value){
  let text=normalizedDiscursiveText(value);
  if(!text)return null;
  // Também reconhece itens numerados: a) is b) are; a: is, b: are.
  text=text
    .replace(/(?:^|\s)[a-e]\s*[).:]\s*/g,'§')
    .replace(/[\/,;|&+]+/g,'§')
    .replace(/\b(?:e|ou|and|or)\b/g,'§');
  const parts=text.split('§').map(v=>v.trim()).filter(Boolean);
  return parts.length>=2?parts.map(canonicalDiscursiveAtom):null;
}
function discursiveOrderMatters(q){
  const prompt=normalizedDiscursiveText(q?.pergunta||'');
  return /\b[a-e]\)|\bprimeiro\b|\bdepois\b|\brespectivamente\b|\bna ordem\b/.test(prompt);
}
function sameDiscursiveList(input,expected,q){
  const a=splitDiscursiveList(input),b=splitDiscursiveList(expected);
  if(!a||!b||a.length!==b.length)return false;
  if(discursiveOrderMatters(q))return a.every((v,i)=>v===b[i]);
  const aa=a.slice().sort(),bb=b.slice().sort();
  return aa.every((v,i)=>v===bb[i]);
}
function discursiveAcceptedAnswers(q){
  const extras=Array.isArray(q?.respostas_aceitas)?q.respostas_aceitas:[];
  return [q?.resposta_esperada,...extras]
    .map(v=>String(v??'').trim())
    .filter(Boolean);
}
function discursiveAnswerMatches(input,q){
  const normalized=normalizeDiscursiveAnswer(input);
  if(!normalized)return false;
  if(q?.aceitar_qualquer_resposta===true)return true;
  const accepted=discursiveAcceptedAnswers(q);
  return accepted.some(expected=>{
    // 1) mesma resposta ignorando caixa, acentos, espaços, hífens e pontuação;
    if(normalizeDiscursiveAnswer(expected)===normalized)return true;
    // 2) mesmo conceito escrito em português ou inglês;
    if(canonicalDiscursiveAtom(expected)===canonicalDiscursiveAtom(input))return true;
    // 3) listas com separadores diferentes: e, ou, and, or, /, vírgula, ;, &, +.
    return sameDiscursiveList(input,expected,q);
  });
}
function objectiveAlternativeCount(q){
  const n=Array.isArray(q?.alternativas)?q.alternativas.length:4;
  return Math.max(2,Math.min(5,Number.isInteger(n)?n:4));
}
function objectiveCorrectIndex(q){
  const n=objectiveAlternativeCount(q);
  const idx=Number(q?.correta);
  return Number.isInteger(idx)&&idx>=0&&idx<n?idx:0;
}
function validQuestionPool(area){
  if(!game)return[];
  let used=new Set(game.used_questions||[]);
  let pool=game.preQs?game.preQs:(modeDB(game.game_mode).perguntas||[]);
  return pool.filter(p=>{
    const type=questionType(p);
    const validByType=type==='discursiva'
      ? !!String(p.resposta_esperada||'').trim()
      : type==='verdadeiro_falso'
        ? trueFalseCorrect(p)!==null
        : (Array.isArray(p.alternativas)&&p.alternativas.length>=2&&p.alternativas.length<=5&&p.alternativas.every(v=>String(v??'').trim())&&Number.isInteger(Number(p.correta))&&Number(p.correta)>=0&&Number(p.correta)<p.alternativas.length);
    return p.area===area &&
      (!(game.subjects_selected||[]).length||(game.subjects_selected||[]).includes(subjectOf(p,game.game_mode))) &&
      game.difficulties_selected.includes(diffNorm(p.dificuldade)) &&
      validByType &&
      !used.has(questionKey(p))
  })
}
function hasAvailableQuestions(area){
  return SPECIAL.has(area)||validQuestionPool(area).length>0
}
function sanitizeAreasForGame(areas){
  let selected=(areas||[]).filter(Boolean);
  let playable=selected.filter(a=>!SPECIAL.has(a)&&hasAvailableQuestions(a));
  let specials=selected.filter(a=>SPECIAL.has(a));
  return playable.length?[...playable,...specials]:[]
}
function rebuildWheelAfterQuestion(area){
  if(!game||SPECIAL.has(area))return;
  if(validQuestionPool(area).length===0){
    game.areas_selected=(game.areas_selected||[]).filter(a=>a!==area);
    buildWheel();
    drawWheel();
  }
}
// Chamado depois da correção: antes o aviso era coberto pela mensagem de pontos e a partida não terminava.
function conferirFimDasPerguntas(){
  if(!game||game.areas_selected.some(a=>!SPECIAL.has(a)))return false;
  msg('Fim das perguntas','Todas as perguntas das áreas selecionadas foram usadas.',endGame);
  return true;
}
function markQuestionUsed(q){
  if(!game||!q)return;
  let k=questionKey(q);
  if(!game.used_questions)game.used_questions=[];
  if(!game.used_questions.includes(k))game.used_questions.push(k)
}

function hslToRgbArr(h,s,l){
  s/=100;l/=100;
  let c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
  if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
  return [r+m,g+m,b+m,1]
}
function colorDistance(a,b){
  let dr=(a[0]||0)-(b[0]||0),dg=(a[1]||0)-(b[1]||0),db=(a[2]||0)-(b[2]||0);
  return Math.sqrt(dr*dr+dg*dg+db*db)
}
function assignUniqueWheelColors(){
  if(!wheel||!Array.isArray(wheel.segments))return;
  const specialColors={
    '+5 pontos 1':[0.78,0.78,0.78,1],
    '+5 pontos 2':[0.78,0.78,0.78,1],
    '-5 pontos 1':[0.24,0.24,0.24,1],
    '-5 pontos 2':[0.24,0.24,0.24,1]
  };
  const normalCount=Math.max(1,wheel.segments.filter(s=>!SPECIAL.has(s.nome)).length);
  const used=[];
  let normalIndex=0;
  wheel.segments.forEach((seg,idx)=>{
    let c;
    const specialName=String(seg.nome||'').trim();
    if(specialName.includes('+5')){
      c=[0.78,0.78,0.78,1]; // +5 sempre cinza claro
    }else if(specialName.includes('-5')){
      c=[0.24,0.24,0.24,1]; // -5 sempre cinza escuro
    }else{
      // Golden-angle hue spacing: always different, even when the original JSON has repeated colors.
      c=hslToRgbArr((normalIndex*137.508+18)%360,58,63);
      normalIndex++;
    }
    let guard=0;
    const isSpecialGray=specialName.includes('+5')||specialName.includes('-5');
    while(!isSpecialGray&&used.some(u=>colorDistance(u,c)<0.20)&&guard<40){
      c=hslToRgbArr(((normalIndex+guard+idx)*137.508+31)%360,60,60);
      guard++;
    }
    seg.cor=c;
    used.push(c);
  });
}

function buildWheel(){
  let mode=game.game_mode,data=modeDB(mode),pairs;
  game.areas_selected=sanitizeAreasForGame(game.areas_selected);
  if(game.preQs){
    let questionAreas=[...new Set(game.preQs.map(q=>q.area))].filter(a=>game.areas_selected.includes(a)&&hasAvailableQuestions(a));
    let specialAreas=(game.areas_selected||[]).filter(a=>SPECIAL.has(a)&&(data.areas||{})[a]);
    let areas=[...new Set([...questionAreas,...specialAreas])];
    pairs=areas.map(a=>[a,(data.areas||{})[a]||[Math.random(),Math.random(),Math.random(),1]])
  }else{
    pairs=Object.entries(data.areas||{}).filter(([a])=>game.areas_selected.includes(a)&&(SPECIAL.has(a)||hasAvailableQuestions(a)))
  }
  let norm=pairs.filter(p=>!SPECIAL.has(p[0]));
  let specials=norm.length?pairs.filter(p=>SPECIAL.has(p[0])):[];
  let playable=[...norm,...specials],total=playable.length,res=[];
  shuffle(specials);
  shuffle(norm);
  if(specials.length){
    res=Array(total).fill(null);
    let step=total/specials.length,pos=0;
    specials.forEach(sp=>{
      let idx=Math.round(pos)%total;
      while(res[idx])idx=(idx+1)%total;
      res[idx]=sp;
      pos+=step
    });
    norm.forEach(n=>{
      let i=res.findIndex(x=>!x);
      if(i>=0)res[i]=n
    })
  }else{
    res=shuffle(norm.slice())
  }
  wheel.segments=res.filter(Boolean).map(([nome,cor])=>{
    let peso=SPECIAL.has(nome)&&specials.length?0.1/specials.length:(norm.length?0.9/norm.length:1);
    return{nome,cor,peso}
  });
  assignUniqueWheelColors();
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function renderScore(){let sc=$('#scoreboard');sc.innerHTML=game.scores.map((s,i)=>`<div class="scoreLabel">Equipe ${i+1}: ${s}</div>`).join('')}
function clamp01(v){return Math.max(0,Math.min(1,v))}
function liquidColor(c,mode='base'){
  let r=c[0]||0,g=c[1]||0,b=c[2]||0,a=c[3]??1;
  if(mode==='light'){r=clamp01(r*1.25+.08);g=clamp01(g*1.25+.08);b=clamp01(b*1.25+.08)}
  if(mode==='dark'){r=clamp01(r*.55+.03);g=clamp01(g*.55+.02);b=clamp01(b*.55+.015)}
  if(mode==='coffee'){r=clamp01(r*.62+.18);g=clamp01(g*.48+.09);b=clamp01(b*.35+.035);a*=.92}
  return`rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a})`
}
function drawLiquidSegment(ctx,cx,cy,r,rad1,rad2,seg,selected,t){
  ctx.beginPath();
  ctx.moveTo(cx,cy);
  ctx.arc(cx,cy,r,rad1,rad2);
  ctx.closePath();

  let mid=(rad1+rad2)/2;
  let hx=cx+Math.cos(mid+t*.00045)*r*.22;
  let hy=cy+Math.sin(mid+t*.00045)*r*.22;
  let grad=ctx.createRadialGradient(hx,hy,r*.04,cx,cy,r);
  grad.addColorStop(0,liquidColor(seg.cor,selected?'light':'light'));
  grad.addColorStop(.44,liquidColor(seg.cor,'base'));
  grad.addColorStop(.78,liquidColor(seg.cor,'coffee'));
  grad.addColorStop(1,liquidColor(seg.cor,'dark'));
  ctx.fillStyle=grad;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Sombra líquida/coffee wash para unificar o visual com a xícara
  let coffee=ctx.createRadialGradient(cx-r*.15,cy-r*.22,r*.05,cx,cy,r*.95);
  coffee.addColorStop(0,'rgba(255,230,175,.12)');
  coffee.addColorStop(.45,'rgba(80,38,12,.08)');
  coffee.addColorStop(1,'rgba(35,14,4,.30)');
  ctx.fillStyle=coffee;
  ctx.fillRect(cx-r,cy-r,r*2,r*2);

  // Ondas internas no segmento, tipo café mexido
  ctx.globalCompositeOperation='screen';
  ctx.lineWidth=Math.max(2,r*.007);
  for(let i=0;i<4;i++){
    let rr=r*(.25+i*.16+Math.sin(t*.0014+i+mid)*.018);
    ctx.beginPath();
    ctx.strokeStyle=`rgba(255,245,210,${selected?.24:.11})`;
    let a1=rad1+Math.sin(t*.001+i)*.07;
    let a2=rad2+Math.cos(t*.001+i)*.07;
    ctx.arc(cx,cy,rr,a1,a2);
    ctx.stroke();
  }

  // Veios escuros, imitando correnteza dentro do líquido
  ctx.globalCompositeOperation='multiply';
  ctx.lineWidth=Math.max(2,r*.006);
  for(let i=0;i<3;i++){
    let rr=r*(.34+i*.18+Math.cos(t*.0011+i*2+mid)*.02);
    ctx.beginPath();
    ctx.strokeStyle='rgba(55,22,6,.16)';
    ctx.arc(cx,cy,rr,rad1+0.05,rad2-0.05);
    ctx.stroke();
  }

  if(selected){
    ctx.globalCompositeOperation='screen';
    // brilho da fatia selecionada, suave e sem formar seta/triângulo.
    let selGlow=ctx.createRadialGradient(cx,cy,r*.10,cx,cy,r*.92);
    selGlow.addColorStop(0,'rgba(255,255,255,.16)');
    selGlow.addColorStop(.55,'rgba(255,246,210,.10)');
    selGlow.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=selGlow;
    ctx.fillRect(cx-r,cy-r,r*2,r*2);

    ctx.globalCompositeOperation='source-over';
    ctx.strokeStyle='rgba(255,249,225,.46)';
    ctx.lineWidth=Math.max(2,r*.008);
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r*.985,rad1,rad2);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();

  // Divisória suave, sem cara chapada
  ctx.strokeStyle=selected?'rgba(255,244,220,.46)':'rgba(30,12,4,.20)';
  ctx.lineWidth=selected?Math.max(2,r*.007):Math.max(1.2,r*.0035);
  ctx.stroke();
}
function drawCoffeeSwirl(ctx,cx,cy,r,t){
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx,cy,r*.92,0,Math.PI*2);
  ctx.clip();

  // Grande brilho da superfície líquida
  let shine=ctx.createRadialGradient(cx-r*.28,cy-r*.32,r*.02,cx-r*.18,cy-r*.2,r*.72);
  shine.addColorStop(0,'rgba(255,250,222,.22)');
  shine.addColorStop(.25,'rgba(255,230,170,.10)');
  shine.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=shine;
  ctx.fillRect(cx-r,cy-r,r*2,r*2);

  // Espiral central, dando sensação de café girando
  ctx.globalCompositeOperation='screen';
  ctx.lineCap='round';
  for(let j=0;j<3;j++){
    ctx.beginPath();
    let turns=2.15+j*.28;
    for(let i=0;i<180;i++){
      let p=i/179;
      let ang=p*Math.PI*2*turns+t*.0012+j*2.1;
      let rr=r*(.07+p*.70)+Math.sin(p*18+t*.002+j)*r*.012;
      let x=cx+Math.cos(ang)*rr;
      let y=cy+Math.sin(ang)*rr;
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=`rgba(255,236,190,${.12-j*.025})`;
    ctx.lineWidth=r*(.012-j*.0025);
    ctx.stroke();
  }

  // Micro bolhas/reflexos
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<16;i++){
    let ang=i*2.399+t*.00032;
    let rr=r*(.18+((i*37)%60)/100);
    let x=cx+Math.cos(ang)*rr;
    let y=cy+Math.sin(ang)*rr;
    ctx.beginPath();
    ctx.fillStyle=`rgba(255,238,190,${.07+(i%3)*.025})`;
    ctx.arc(x,y,r*(.006+(i%4)*.002),0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHandlePointerCue(ctx,cx,cy,r,t){
  // Sem desenho extra: a alça da caneca funciona só como referência lógica.
  // O destaque acontece na própria fatia selecionada, sem triângulo/brilho residual.
}
function syncWheelTransform(angle=wheel.angle){
  const c=$('#wheelCanvas');
  if(!c)return;
  c.style.transform=`rotate(${angle}deg)`;
}
function setWheelFallbackVisible(visible){
  const img=$('#wheelFallback');
  if(!img)return;
  img.style.visibility=visible?'visible':'hidden';
}
function updateWheelFallback(){
  const c=$('#wheelCanvas');
  const img=$('#wheelFallback');
  if(!c||!img)return;
  try{
    img.src=c.toDataURL('image/png');
    img.style.visibility='visible';
  }catch(e){}
}
function drawWheel(highlightSelected=true){
  const c=$('#wheelCanvas');
  if(!c)return;
  const ctx=c.getContext('2d',{alpha:true});
  const W=c.width,H=c.height,cx=W/2,cy=H/2,r=Math.min(W,H)/2*.9;
  ctx.clearRect(0,0,W,H);
  if(!wheel.segments.length){syncWheelTransform();setWheelFallbackVisible(false);return}

  // A arte líquida é cara de desenhar, então ela é rasterizada apenas quando
  // a composição da roda muda ou quando precisamos destacar o resultado.
  // Durante o giro, o canvas pronto é rotacionado pela camada de composição/GPU.
  const t=performance.now();
  const total=wheel.segments.reduce((a,s)=>a+s.peso,0);
  const pointerLocal=normDeg(HANDLE_POINTER_DEG-wheel.angle);
  let cur=0;
  for(const seg of wheel.segments){
    const deg=seg.peso/total*360;
    const rad1=cur*Math.PI/180,rad2=(cur+deg)*Math.PI/180;
    const selected=!!highlightSelected&&angleInSegment(cur,cur+deg,pointerLocal);
    drawLiquidSegment(ctx,cx,cy,r,rad1,rad2,seg,selected,t);
    cur+=deg;
  }

  drawCoffeeSwirl(ctx,cx,cy,r,t);
  drawHandlePointerCue(ctx,cx,cy,r,t);

  ctx.beginPath();
  ctx.arc(cx,cy,r,0,Math.PI*2);
  const rim=ctx.createRadialGradient(cx,cy,r*.72,cx,cy,r);
  rim.addColorStop(0,'rgba(0,0,0,0)');
  rim.addColorStop(.72,'rgba(0,0,0,0)');
  rim.addColorStop(1,'rgba(25,10,3,.34)');
  ctx.fillStyle=rim;
  ctx.fill();

  syncWheelTransform();
  updateWheelFallback();
}
function bright(c){return liquidColor(c,'light')}

const HANDLE_POINTER_DEG=0; // alça da caneca = lado direito da roleta
function normDeg(a){return((a%360)+360)%360}
function angleInSegment(startDeg,endDeg,angleDeg){
  startDeg=normDeg(startDeg); endDeg=normDeg(endDeg); angleDeg=normDeg(angleDeg);
  if(startDeg<=endDeg)return angleDeg>=startDeg&&angleDeg<endDeg;
  return angleDeg>=startDeg||angleDeg<endDeg;
}

function selectedSeg(){
  if(!wheel.segments.length)return null;
  let total=wheel.segments.reduce((a,s)=>a+s.peso,0),pointerLocal=normDeg(HANDLE_POINTER_DEG-wheel.angle),cur=0;
  for(let s of wheel.segments){
    let d=s.peso/total*360;
    if(angleInSegment(cur,cur+d,pointerLocal))return s;
    cur+=d
  }
  return wheel.segments[0]
}
function stopWheelAnimation(){
  if(wheel.raf){cancelAnimationFrame(wheel.raf);wheel.raf=null}
  if(wheel.spinAnimation){
    try{wheel.spinAnimation.cancel()}catch(e){}
    wheel.spinAnimation=null;
  }
  wheel.anim=false;
  wheel.speed=0;
  const c=$('#wheelCanvas');
  if(c)c.classList.remove('wheelSpinning');
  setWheelFallbackVisible(true);
}
// Avisa a camada visual (cinematic-ui.js) sem acoplar a lógica do jogo a ela.
function uiFx(kind){try{window.dispatchEvent(new CustomEvent('roleta:fx',{detail:kind}))}catch(e){}}
function finishSpin(targetAngle){
  uiFx('spinEnd');
  const c=$('#wheelCanvas');
  wheel.angle=normDeg(targetAngle);
  wheel.speed=0;
  wheel.anim=false;
  wheel.raf=null;
  wheel.spinAnimation=null;
  if(c){
    c.classList.remove('wheelSpinning');
    c.style.transform=`rotate(${wheel.angle}deg)`;
  }
  setWheelFallbackVisible(true);
  // Só agora redesenha para aplicar o brilho à fatia realmente selecionada.
  drawWheel(true);
  const seg=selectedSeg();
  if(seg)handleArea(seg.nome);
}
function spin(){
  if(!game||wheel.anim||$('#overlay').classList.contains('show'))return;
  unlockMobileAudio();
  buildWheel();
  if(!wheel.segments.length||!game.areas_selected.some(a=>!SPECIAL.has(a))){
    msg('Fim das perguntas','Não há mais áreas com perguntas disponíveis.',endGame);
    return;
  }

  $('#instruction').style.display='none';
  stopWheelAnimation();
  wheel.anim=true;
  uiFx('spin');

  const c=$('#wheelCanvas');
  const startAngle=normDeg(wheel.angle);
  const extraTurns=6+Math.floor(Math.random()*3);
  const randomStop=Math.random()*360;
  const targetAngle=startAngle+extraTurns*360+randomStop;
  const duration=4200+Math.random()*900;

  // Desenha uma única textura sem highlight. Daqui até o final do giro,
  // só a propriedade transform muda: nada de gradientes/paths por frame.
  drawWheel(false);
  setWheelFallbackVisible(false);
  if(c)c.classList.add('wheelSpinning');

  if(c&&typeof c.animate==='function'){
    const anim=c.animate(
      [
        {transform:`rotate(${startAngle}deg)`},
        {transform:`rotate(${targetAngle}deg)`}
      ],
      {
        duration,
        easing:'cubic-bezier(.08,.62,.12,1)',
        fill:'forwards'
      }
    );
    wheel.spinAnimation=anim;
    anim.onfinish=()=>finishSpin(targetAngle);
    anim.oncancel=()=>{if(c)c.classList.remove('wheelSpinning');setWheelFallbackVisible(true)};
    return;
  }

  // Fallback antigo, mas também leve: atualiza apenas o transform do canvas.
  const start=performance.now();
  const delta=targetAngle-startAngle;
  const easeOut=t=>1-Math.pow(1-t,4);
  function step(now){
    if(!wheel.anim)return;
    const p=Math.min(1,(now-start)/duration);
    const a=startAngle+delta*easeOut(p);
    if(c)c.style.transform=`rotate(${a}deg)`;
    if(p<1){wheel.raf=requestAnimationFrame(step);return}
    finishSpin(targetAngle);
  }
  wheel.raf=requestAnimationFrame(step);
}
function handleArea(area){
  if(!area){msg('Erro','Nenhuma área foi selecionada!');return}
  if(area.includes('pontos')){if(area.includes('+5'))addPoints(5);else addPoints(-5);return}
  let q=pickQuestion(area);
  if(!q){
    game.areas_selected=(game.areas_selected||[]).filter(a=>a!==area);
    buildWheel();
    drawWheel();
    if(!wheel.segments.length)msg('Fim das perguntas','Não há mais perguntas disponíveis.',endGame);
    return
  }
  questionPopup(area,q)
}
function addPoints(n){
  if(!game)return;
  const group=`O grupo (Equipe ${game.current_team+1})`;
  if(n>0){
    game.scores[game.current_team]+=n;
    msg('Pontos',`+${n} Pontos! ${group} pode repetir o giro.`);
    okSound.play().catch(()=>{});uiFx('ok');
  }else{
    game.scores[game.current_team]=Math.max(0,game.scores[game.current_team]+n);
    msg('Pontos',`${n} Pontos! ${group} pode repetir o giro.`);
    errSound.play().catch(()=>{});uiFx('err');
  }
  renderScore();
}
function pickQuestion(area){
  let pool=validQuestionPool(area);
  return pool[Math.floor(Math.random()*pool.length)]
}
function questionPopup(area,q){
  let tl=game.time_limit_secs,rem=tl;
  let color=(modeDB(game.game_mode).areas||{})[area]||[.2,.2,.2,1];
  const type=questionType(q);
  const meta=`${esc(subjectOf(q,game.game_mode))} · ${esc(area)} · ${esc(q.dificuldade||'')} · ${questionTypeLabel(type)}`;
  let controls='';
  if(type==='discursiva'){
    controls=`<div class="discursiveControls">
      <label class="discursiveAnswerLabel" for="discursiveAnswerInput">Digite a resposta:</label>
      <input id="discursiveAnswerInput" class="discursiveAnswerInput" type="text" autocomplete="off" spellcheck="false" placeholder="Escreva sua resposta aqui">
      <div class="discursiveToleranceNote">A correção ignora maiúsculas, acentos e pontuação. Em conceitos, termos equivalentes podem valer; nas traduções e lacunas, use o idioma solicitado. Respostas em lista aceitam diferentes separadores e itens a), b), c).</div>
      <div class="discursiveAnswerActions">
        <button id="submitDiscursiveAnswer" class="stdBtn discursiveSubmit" style="background-image:url('${A['botao generico popup generico.png']}')">Responder</button>
        ${hasQuestionHint(q)?`<button class="stdBtn discursiveHint" data-result="hint" style="background-image:url('${A['botao generico popup generico.png']}')">Dica</button>`:''}
      </div>
    </div>`;
  }else if(type==='verdadeiro_falso'){
    controls=`<div class="trueFalseControls">
      <div class="trueFalseAnswerRow" role="group" aria-label="Escolha Verdadeiro ou Falso">
        <button class="stdBtn trueFalseBtn trueFalseTrue" data-v="true" style="background-image:url('${A['botao generico popup generico.png']}')">Verdadeiro</button>
        <button class="stdBtn trueFalseBtn trueFalseFalse" data-v="false" style="background-image:url('${A['botao generico popup generico.png']}')">Falso</button>
      </div>
      ${hasQuestionHint(q)?`<button class="stdBtn trueFalseHint" type="button" style="background-image:url('${A['botao generico popup generico.png']}')">Dica</button>`:''}
    </div>`;
  }else{
    const objectiveChoices=shuffle((q.alternativas||[]).map((a,i)=>[a,i]));if(hasQuestionHint(q))objectiveChoices.push(['Dica',(q.alternativas||[]).length]);controls=objectiveChoices.map(([a,i])=>`<button class="stdBtn ans" data-i="${i}" style="background-image:url('${A['botao generico popup generico.png']}');font-size:18px">${esc(a)}</button>`).join('');
  }
  const questionImageSrc=resolveImageSource(q.imagem_pergunta||q.question_image||'');
  const questionImageHtml=questionImageSrc?`<div class="questionPromptImageWrap"><img class="questionPromptImage" src="${esc(questionImageSrc)}" alt="Imagem da pergunta" onerror="this.closest('div').style.display='none'"></div>`:'';
  let html=`<div style="height:100%;display:flex;flex-direction:column;padding:15px 40px 25px;gap:15px"><div class="questionToolbar"><div id="timerLabel" class="label" style="font-size:18px">Tempo restante: ${rem}s</div><button id="skipQuestionBtn" class="skipQuestionBtn" type="button" title="Anular pergunta com senha" aria-label="Anular pergunta com senha">&gt;&gt;&gt;&gt;</button></div><div class="scroll kvScroll" style="flex:1"><div style="padding:0 40px 10px;display:flex;flex-direction:column;gap:10px"><div class="questionMeta">${meta}</div><div class="label" style="font-size:20px;text-align:center;white-space:pre-wrap">[Equipe ${game.current_team+1}] ${esc(q.pergunta||'Pergunta não encontrada.')}</div>${questionImageHtml}${controls}</div></div></div>`;
  popup(html,1093,494,'popup genérico HD.png').parentElement.style.backgroundColor=rgba(color,.3);
  let hintUsed=false;
  let skipAuthOpen=false;
  $('#skipQuestionBtn').onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    if(skipAuthOpen)return;
    skipAuthOpen=true;
    const host=$('#popupHost');
    // Sem nenhuma conta de professor neste navegador, basta confirmar.
    const comSenha=PROF.existe();
    const layer=document.createElement('div');
    layer.className='hintLayer skipAuthLayer';
    layer.innerHTML=`<form class="hintCard skipAuthCard" autocomplete="off">
      <h2>Anular pergunta</h2>
      <p>A equipe mantém os pontos e joga novamente.${comSenha?'':' Para exigir senha aqui, crie uma conta de professor em Configurações.'}</p>
      ${comSenha?'<label for="skipAuthPassword">Senha do professor</label>':''}
      <input ${comSenha?'':'hidden disabled'} id="skipAuthPassword" name="skipAuthPassword" class="skipAuthInput" type="password" autocomplete="current-password" maxlength="64" spellcheck="false" required aria-required="true" placeholder="••••••">
      <div id="skipAuthError" class="skipAuthError" aria-live="polite"></div>
      <div class="skipAuthActions"><button class="hintOk skipAuthConfirm" type="submit">Confirmar</button><button class="hintOk skipAuthCancel" type="button">Voltar</button></div>
    </form>`;
    host.appendChild(layer);
    const input=layer.querySelector('#skipAuthPassword');
    const feedback=layer.querySelector('#skipAuthError');
    const confirm=layer.querySelector('.skipAuthConfirm');
    const cancel=()=>{layer.remove();skipAuthOpen=false};
    layer.querySelector('.skipAuthCancel').onclick=cancel;
    layer.querySelector('form').onsubmit=async event=>{
      event.preventDefault();
      if(confirm.disabled)return;
      confirm.disabled=true;
      try{
        const authorized=!comSenha||await PROF.senhaValida(input.value,game?.professor_id);
        if(!layer.isConnected)return;
        if(!authorized){
          feedback.textContent='Senha incorreta. A pergunta continua valendo.';
          input.value='';
          input.focus();
          return;
        }
        skipAuthOpen=false;
        closePopup();
        markQuestionUsed(q);
        rebuildWheelAfterQuestion(area);
        if(!conferirFimDasPerguntas()){
          msg('Pergunta anulada',`Nenhum ponto foi alterado. A Equipe ${game.current_team+1} pode girar novamente.`);
        }
      }catch(error){
        feedback.textContent='Não foi possível validar a senha neste navegador.';
      }finally{
        confirm.disabled=false;
      }
    };
    input.focus();
  };
  const finishQuestion=(correct,answerMarked=null)=>{
    const marked=type==='discursiva'
      ? String(answerMarked??'')
      : type==='verdadeiro_falso'
        ? (answerMarked===true?'Verdadeiro':answerMarked===false?'Falso':String(answerMarked??''))
        : answerMarked;
    const expected=type==='discursiva'
      ? (q.resposta_esperada||'')
      : type==='verdadeiro_falso'
        ? (trueFalseCorrect(q)===true?'Verdadeiro':'Falso')
        : q.correta;
    const awardedPoints=correct?effectivePts(q.dificuldade,hintUsed):0;
    let rec={materia:subjectOf(q,game.game_mode),area,difficulty:q.dificuldade,question:q.pergunta,question_image:q.imagem_pergunta||q.question_image||'',question_type:type,alternativas:type==='objetiva'?q.alternativas:undefined,answer_marked:marked,correct_answer:expected,accepted_answers:type==='discursiva'?discursiveAcceptedAnswers(q):undefined,is_correct:correct,hint_used:hintUsed,base_points:pts(q.dificuldade),awarded_points:awardedPoints,equipe:game.current_team+1,answer_time_secs:tl-rem,question_key:questionKey(q)};
    game.rounds.push(rec);
    markQuestionUsed(q);
    if(correct){
      okSound.play().catch(()=>{});uiFx('ok');
      game.scores[game.current_team]+=awardedPoints;
      renderScore();
      closePopup();
      rebuildWheelAfterQuestion(area);
      showRoundFeedback(hintUsed?`+${awardedPoints} pontos adicionados! (com dica = 85%)`:`+${awardedPoints} pontos adicionados!`,q,nextTeam,true)
    }else{
      errSound.play().catch(()=>{});uiFx('err');
      closePopup();
      rebuildWheelAfterQuestion(area);
      showRoundFeedback('Que pena, você errou!',q,nextTeam)
    }
  };
  timer=setInterval(()=>{
    if(skipAuthOpen)return;
    if(rem<=0){
      const expected=type==='discursiva'
        ? (q.resposta_esperada||'')
        : type==='verdadeiro_falso'
          ? (trueFalseCorrect(q)===true?'Verdadeiro':'Falso')
          : q.correta;
      game.rounds.push({materia:subjectOf(q,game.game_mode),area,difficulty:q.dificuldade,question:q.pergunta,question_image:q.imagem_pergunta||q.question_image||'',question_type:type,alternativas:type==='objetiva'?q.alternativas:undefined,answer_marked:'Tempo esgotado',correct_answer:expected,accepted_answers:type==='discursiva'?discursiveAcceptedAnswers(q):undefined,is_correct:false,hint_used:hintUsed,base_points:pts(q.dificuldade),awarded_points:0,equipe:game.current_team+1,answer_time_secs:tl,question_key:questionKey(q),timed_out:true});
      closePopup();
      markQuestionUsed(q);
      rebuildWheelAfterQuestion(area);
      showRoundFeedback('Tempo esgotado!',q,nextTeam);
      return
    }
    rem--;
    let l=$('#timerLabel');
    if(l)l.textContent=`Tempo restante: ${rem}s`
  },1000);
  if(type==='discursiva'){
    const input=$('#discursiveAnswerInput');
    const submit=$('#submitDiscursiveAnswer');
    const hint=$('.discursiveHint');
    const gradeDiscursive=e=>{
      e&&e.preventDefault&&e.preventDefault();
      e&&e.stopPropagation&&e.stopPropagation();
      const answer=String(input?.value||'').trim();
      if(!answer){toast('Digite uma resposta antes de continuar.');input?.focus();return}
      finishQuestion(discursiveAnswerMatches(answer,q),answer);
    };
    if(submit)submit.onclick=gradeDiscursive;
    if(input){
      input.focus();
      input.addEventListener('keydown',e=>{if(e.key==='Enter')gradeDiscursive(e)});
    }
    if(hint)hint.onclick=e=>{e.preventDefault();e.stopPropagation();hintUsed=true;showHint(q)};
    return;
  }
  if(type==='verdadeiro_falso'){
    const correctValue=trueFalseCorrect(q);
    $$('.trueFalseBtn').forEach(b=>b.onclick=e=>{
      e&&e.preventDefault&&e.preventDefault();
      e&&e.stopPropagation&&e.stopPropagation();
      const marked=b.dataset.v==='true';
      finishQuestion(marked===correctValue,marked);
    });
    const hint=$('.trueFalseHint');
    if(hint)hint.onclick=e=>{e.preventDefault();e.stopPropagation();hintUsed=true;showHint(q)};
    return;
  }
  $$('.ans').forEach(b=>b.onclick=e=>{
    e&&e.preventDefault&&e.preventDefault();
    e&&e.stopPropagation&&e.stopPropagation();
    let i=+b.dataset.i;
    if(hasQuestionHint(q)&&i===(q.alternativas||[]).length){hintUsed=true;showHint(q);return}
    let correct=i===Number(q.correta);
    const awardedPoints=correct?effectivePts(q.dificuldade,hintUsed):0;
    let rec={materia:subjectOf(q,game.game_mode),area,difficulty:q.dificuldade,question:q.pergunta,question_image:q.imagem_pergunta||q.question_image||'',question_type:type,alternativas:type==='objetiva'?q.alternativas:undefined,answer_marked:i,correct_answer:q.correta,is_correct:correct,hint_used:hintUsed,base_points:pts(q.dificuldade),awarded_points:awardedPoints,equipe:game.current_team+1,answer_time_secs:tl-rem,question_key:questionKey(q)};
    game.rounds.push(rec);
    markQuestionUsed(q);
    if(correct){
      okSound.play().catch(()=>{});uiFx('ok');
      game.scores[game.current_team]+=awardedPoints;
      renderScore();
      closePopup();
      rebuildWheelAfterQuestion(area);
      showRoundFeedback(hintUsed?`+${awardedPoints} pontos adicionados! (com dica = 85%)`:`+${awardedPoints} pontos adicionados!`,q,nextTeam,true)
    }else{
      errSound.play().catch(()=>{});uiFx('err');
      closePopup();
      rebuildWheelAfterQuestion(area);
      showRoundFeedback('Que pena, você errou!',q,nextTeam)
    }
  })
}
function respostaCertaTexto(q){
  const type=questionType(q);
  if(type==='discursiva')return String(q?.resposta_esperada||'');
  if(type==='verdadeiro_falso')return trueFalseCorrect(q)?'Verdadeiro':'Falso';
  return String(q?.alternativas?.[Number(q?.correta)]??'');
}
function showRoundFeedback(message,q,after,certo=false){
  const explanation=String(q?.explicacao||'').trim(),resposta=respostaCertaTexto(q);
  if((certo&&!explanation)||!(explanation||resposta)){msg('Pontos',message,after);return}
  popup(`<div class="fbCaixa">
    <div class="fbTitulo">${esc(message)}</div>
    <div class="fbTexto">${resposta?`<b>Resposta correta: ${esc(resposta)}</b>`:''}${esc(explanation)}</div>
    <button id="cafeContinueBtn" class="stdBtn" type="button" style="background-image:url('${A['botao generico popup generico.png']||''}')">Continuar</button>
  </div>`,900,explanation?440:330,'popup genérico HD.png');
  $('#cafeContinueBtn').onclick=()=>{closePopup();after&&after()};
}
function showHint(q){
  const host=$('#popupHost');
  if(!host)return;
  const hintText=String(q?.dica_texto||'').trim();
  const hintImageSrc=resolveImageSource(q?.dica_imagem||'');
  if(!hintText&&!hintImageSrc){toast('Esta pergunta não possui dica cadastrada.');return}
  const old=host.querySelector('.hintLayer');
  if(old)old.remove();

  const layer=document.createElement('div');
  layer.className='hintLayer';
  layer.innerHTML=`<div class="hintCard" role="dialog" aria-modal="true">
    <h2>Dica</h2>
    <div class="hintPenalty">Usar a dica reduz a pontuação desta questão para 85% do valor original.</div>
    ${hintText?`<div class="hintText">${esc(hintText)}</div>`:''}
    ${hintImageSrc?`<div class="hintMediaWrap"><img class="hintMediaImage" src="${esc(hintImageSrc)}" alt="Imagem da dica" onerror="this.closest('div').style.display='none'"></div>`:''}
    <button class="hintOk" type="button">OK</button>
  </div>`;

  layer.addEventListener('click',e=>{
    // Clique no fundo da dica fecha só a dica.
    // Não usa captura, para não bloquear o botão OK.
    e.stopPropagation();
    if(e.target===layer)layer.remove();
  },false);

  const ok=layer.querySelector('.hintOk');
  const closeHint=e=>{
    e&&e.preventDefault&&e.preventDefault();
    e&&e.stopPropagation&&e.stopPropagation();
    layer.remove();
  };
  ok.addEventListener('click',closeHint,false);

  host.appendChild(layer);
}
function nextTeam(){if(!game)return;game.current_team=(game.current_team+1)%game.num_teams;renderScore();conferirFimDasPerguntas()}
function parseHistoryDate(value){
  if(!value)return NaN;
  if(typeof value==='number')return Number.isFinite(value)?value:NaN;
  const direct=Date.parse(value);
  if(Number.isFinite(direct))return direct;
  const m=String(value).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,)?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if(!m)return NaN;
  return new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),Number(m[4]),Number(m[5]),Number(m[6]||0)).getTime();
}
function historyDurationSeconds(s){
  for(const key of ['duration_secs','duration_seconds','duration']){
    const n=Number(s?.[key]);
    if(Number.isFinite(n)&&n>=0)return Math.round(n);
  }
  const start=Number(s?.started_at_ms)||parseHistoryDate(s?.started_at);
  const end=Number(s?.ended_at_ms)||parseHistoryDate(s?.ended_at);
  if(Number.isFinite(start)&&Number.isFinite(end)&&end>=start)return Math.round((end-start)/1000);
  const roundSeconds=(s?.rounds||[]).reduce((sum,r)=>sum+(Number(r?.answer_time_secs)||0),0);
  return roundSeconds>0?Math.round(roundSeconds):null;
}
function formatHistoryDuration(s){
  const total=historyDurationSeconds(s);
  if(total==null)return '—';
  const h=Math.floor(total/3600),m=Math.floor((total%3600)/60),sec=total%60;
  if(h>0)return `${h}h ${m}min ${sec}s`;
  if(m>0)return `${m}min ${sec}s`;
  return `${sec}s`;
}
function endGame(){if(!game||!game.scores.length||game.encerrada)return;game.encerrada=true;if(!game.rounds.length&&!game.scores.some(Boolean)){stopWheelAnimation();game=null;show('home');return}stopWheelAnimation();let max=Math.max(...game.scores),w=game.scores.map((s,i)=>s===max?i+1:null).filter(Boolean),txt=w.length===1?`Equipe ${w[0]} venceu com ${max} pontos!`:`Empate entre as equipes: ${w.join(', ')} com ${max} pontos!`;let hist=load(HIST_KEY,[]);const endedAtMs=Date.now(),startMs=Number(game.started_at_ms)||parseHistoryDate(game.started_at),durationSecs=Number.isFinite(startMs)?Math.max(0,Math.round((endedAtMs-startMs)/1000)):null;const {preQs,encerrada,used_questions,...partida}=game;hist.push({...partida,ended_at:new Date(endedAtMs).toLocaleString('pt-BR'),ended_at_ms:endedAtMs,duration_secs:durationSecs,final_scoreboard:Object.fromEntries(game.scores.map((s,i)=>[`Equipe ${i+1}`,s]))});if(!save(HIST_KEY,hist))toast('Memória do navegador cheia: esta partida não entrou no histórico.');msg('Jogo Encerrado',txt,()=>{game=null;show('intro')})}
function renderAddEdit(){
  let c=$('#addEditContent');
  if(editingIndex&&!addEditDraftMode)addEditDraftMode=editingIndex.mode;
  let m=addEditDraftMode||editingIndex?.mode||'Coffee Lovers',existing=editingIndex?modeDB(editingIndex.mode).perguntas[editingIndex.index]:null,initialSubject=existing?subjectOf(existing,editingIndex.mode):defaultSubjectForMode(m),initialType=questionType(existing||{});
  c.innerHTML=`<div class="addEditForm">
    <div class="fieldRow"><span class="fieldLabel" id="editModeLabel">Modo de Jogo:</span><div id="editModeBox" class="selectFieldBox"></div></div>
    <div class="fieldRow"><span class="fieldLabel" id="editSubjectLabel">Matéria:</span><div id="editSubjectBox" class="selectFieldBox"></div></div>
    <div class="fieldRow subjectCreateRow"><label for="newSubject">Nova Matéria:</label><input id="newSubject" type="text" placeholder="Ex.: Física"><button id="addSubject" type="button" class="stdBtn addMetaBtn" style="background-image:url('${A['botao generico listarperguntas.png']}')">Adicionar</button></div>
    <div class="fieldRow"><span class="fieldLabel" id="editAreaLabel">Área:</span><div id="editAreaBox" class="selectFieldBox"></div></div>
    <div class="fieldRow"><label for="newArea">Nova Área:</label><input id="newArea" type="text"><button id="addArea" type="button" class="stdBtn addMetaBtn" style="background-image:url('${A['botao generico listarperguntas.png']}')">Adicionar</button></div>
    <div class="fieldRow"><span class="fieldLabel" id="editTypeLabel">Tipo de questão:</span><div id="editTypeBox" class="selectFieldBox"></div></div>
    <div class="fieldRow"><label for="f0">Pergunta:</label><textarea id="f0" rows="2"></textarea></div>
    <div class="editorMediaBlock questionMediaBlock">
      <div class="editorMediaTitle">Imagem da pergunta <span>opcional</span></div>
      <div class="fieldRow imagePathRow"><label for="questionImg">Caminho da imagem:</label><input id="questionImg" type="text" placeholder="URL, caminho local ou Data URL"><button id="chooseQuestionImg" type="button" class="stdBtn addMetaBtn" style="background-image:url('${A['botao generico listarperguntas.png']}')">Escolher Arquivo</button><input id="questionImgFile" type="file" accept="image/*" hidden></div>
      <div class="fieldRow imagePreviewRow"><label>Prévia:</label><img id="questionImgPreview" class="editorImagePreview" hidden alt="Prévia da imagem da pergunta"></div>
    </div>
    <div id="objectiveFields">
      <div class="fieldRow"><span class="fieldLabel" id="objectiveAltCountLabel">Quantidade de alternativas:</span><div id="objectiveAltCountBox" class="selectFieldBox"></div></div>
      ${['A','B','C','D','E'].map((letter,i)=>`<div class="fieldRow objectiveAlternativeRow" data-alt-index="${i}"><label for="f${i+1}">Alternativa ${letter}:</label><input id="f${i+1}" type="text"></div>`).join('')}
      <div class="fieldRow"><span class="fieldLabel" id="objectiveCorrectLabel">Resposta correta:</span><div id="objectiveCorrectBox" class="selectFieldBox"></div></div>
      <div class="objectiveEditHelp">Escolha entre 2 e 5 alternativas. No jogo, somente as alternativas preenchidas para esta questão serão exibidas.</div>
    </div>
    <div id="discursiveFields" hidden>
      <div class="fieldRow"><label for="expectedAnswerInput">Resposta esperada:</label><textarea id="expectedAnswerInput" rows="2" placeholder="Ex.: Guarda-roupa"></textarea></div>
      <div class="discursiveEditHelp">A correção ignora maiúsculas/minúsculas, acentos, espaços, hífens e pontuação; aceita equivalentes PT/EN cadastrados somente quando fazem sentido no enunciado. Em tradução e lacunas, cadastre respostas no idioma pedido. Listas podem usar a), b), c) ou separadores variados.</div>
      <div class="fieldRow"><label for="acceptedAnswersInput">Outras respostas aceitas:</label><textarea id="acceptedAnswersInput" rows="3" placeholder="Opcional. Uma por linha. Ex.: Roupeiro&#10;Armário"></textarea></div>
    </div>
    <div id="trueFalseFields" hidden>
      <div class="fieldRow"><span class="fieldLabel" id="trueFalseCorrectLabel">Resposta correta:</span><div id="trueFalseCorrectBox" class="selectFieldBox"></div></div>
      <div class="trueFalseEditHelp">No jogo, esta pergunta terá apenas dois botões de resposta: <strong>Verdadeiro</strong> e <strong>Falso</strong>.</div>
    </div>
    <div class="fieldRow"><span class="fieldLabel" id="editDiffLabel">Dificuldade:</span><div id="diffBox" class="selectFieldBox"></div></div>
    <div class="fieldRow"><label for="areaColor">Cor da Área:</label><input id="areaColor" type="color" value="#ffffff"></div>
    <div class="editorMediaBlock hintMediaBlock">
      <div class="editorMediaTitle">Dica <span>opcional</span></div>
      <div class="editorMediaHelp">A dica pode ser só texto, só imagem ou texto + imagem.</div>
      <div class="fieldRow"><label for="hintText">Texto da dica:</label><input id="hintText" type="text" placeholder="Opcional"></div>
      <div class="fieldRow imagePathRow"><label for="hintImg">Caminho da imagem:</label><input id="hintImg" type="text" placeholder="URL, caminho local ou Data URL"><button id="chooseHintImg" type="button" class="stdBtn addMetaBtn" style="background-image:url('${A['botao generico listarperguntas.png']}')">Escolher Arquivo</button><input id="hintImgFile" type="file" accept="image/*" hidden></div>
      <div class="fieldRow imagePreviewRow"><label>Prévia:</label><img id="hintImgPreview" class="editorImagePreview" hidden alt="Prévia da imagem da dica"></div>
    </div>
    <div class="fieldRow"><label for="explicacaoInput">Explicação da resposta:</label><textarea id="explicacaoInput" rows="2" placeholder="Opcional. Aparece depois que a equipe responde"></textarea></div>
    <div class="fieldRow formActions"><span class="fieldSpacer" aria-hidden="true"></span><button id="saveQ" type="button" class="stdBtn" style="flex:1;background-image:url('${A['botao generico listarperguntas.png']}')">Salvar</button><button id="cancelQ" type="button" class="stdBtn" style="flex:1;background-image:url('${A['botao generico listarperguntas.png']}')">Cancelar</button></div>
  </div>`;
  if(!$('#addBack')){imgBtn(c,'addBack','setavoltar.png',20,20,122,86,()=>show('home'),'setavoltar_hover.png');}
  makeSelect($('#editModeBox'),'editMode',MODES,m,0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',v=>{addEditDraftMode=v;redesenharEditor()});
  let currentMode=getSel('editMode')||m;
  makeSelect($('#editSubjectBox'),'editSubject',subjectOptions(currentMode),initialSubject,0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png');
  let areas=Object.keys(modeDB(currentMode).areas||{});
  makeSelect($('#editAreaBox'),'editArea',areas,'Selecione uma Área',0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',a=>{$('#areaColor').value=hex((modeDB(getSel('editMode')).areas||{})[a])});
  makeSelect($('#editTypeBox'),'editType',['Objetiva','Discursiva','Verdadeiro ou Falso'],questionTypeLabel(initialType),0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',updateQuestionTypeFields);
  const initialAltCount=objectiveAlternativeCount(existing);
  makeSelect($('#objectiveAltCountBox'),'objectiveAltCount',['2','3','4','5'],String(initialAltCount),0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',updateObjectiveAlternativeFields);
  renderObjectiveCorrectSelect(initialAltCount,String.fromCharCode(65+objectiveCorrectIndex(existing)));
  makeSelect($('#trueFalseCorrectBox'),'trueFalseCorrect',['Verdadeiro','Falso'],trueFalseCorrect(existing)===false?'Falso':'Verdadeiro',0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png');
  makeSelect($('#diffBox'),'editDiff',['Fácil','Médio','Difícil'],'Fácil',0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png');
  [['editMode','editModeLabel'],['editSubject','editSubjectLabel'],['editArea','editAreaLabel'],['editType','editTypeLabel'],['objectiveAltCount','objectiveAltCountLabel'],['objectiveCorrect','objectiveCorrectLabel'],['trueFalseCorrect','trueFalseCorrectLabel'],['editDiff','editDiffLabel']].forEach(([id,labelId])=>{let el=$('#'+id);if(el){el.setAttribute('role','combobox');el.setAttribute('aria-haspopup','listbox');el.setAttribute('aria-expanded','false');el.setAttribute('aria-labelledby',labelId);el.tabIndex=0;}});
  if(editingIndex){
    let q=modeDB(editingIndex.mode).perguntas[editingIndex.index];
    const targetMode=getSel('editMode')||m;
    const targetSubjects=subjectOptions(targetMode);
    const targetAreas=Object.keys(modeDB(targetMode).areas||{});
    const currentSubject=subjectOf(q,editingIndex.mode);
    setSel('editMode',targetMode);setSel('editSubject',targetSubjects.includes(currentSubject)?currentSubject:defaultSubjectForMode(targetMode));setSel('editArea',targetAreas.includes(q.area)?q.area:'Selecione uma Área');setSel('editType',questionTypeLabel(q));setSel('editDiff',q.dificuldade);
    if(questionType(q)==='verdadeiro_falso')setSel('trueFalseCorrect',trueFalseCorrect(q)===false?'Falso':'Verdadeiro');
    if(questionType(q)==='objetiva'){setSel('objectiveAltCount',String(objectiveAlternativeCount(q)));renderObjectiveCorrectSelect(objectiveAlternativeCount(q),String.fromCharCode(65+objectiveCorrectIndex(q)));}
    $('#f0').value=q.pergunta||'';$('#questionImg').value=q.imagem_pergunta||q.question_image||'';(q.alternativas||[]).forEach((a,i)=>{let f=$('#f'+(i+1));if(f)f.value=a});$('#expectedAnswerInput').value=q.resposta_esperada||'';if($('#acceptedAnswersInput'))$('#acceptedAnswersInput').value=(q.respostas_aceitas||[]).join('\n');$('#hintText').value=q.dica_texto||'';$('#hintImg').value=q.dica_imagem||'';$('#explicacaoInput').value=q.explicacao||'';
    const colorSource=(modeDB(targetMode).areas||{})[getSel('editArea')] || (modeDB(editingIndex.mode).areas||{})[q.area];
    if(colorSource)$('#areaColor').value=hex(colorSource);
  }
  updateQuestionTypeFields();
  updateObjectiveAlternativeFields();
  const updateEditorImagePreview=(inputId,previewId)=>{const input=$('#'+inputId),preview=$('#'+previewId);if(!input||!preview)return;const src=resolveImageSource(input.value);if(src){preview.src=src;preview.hidden=false}else{preview.src='';preview.hidden=true}};
  const bindEditorImagePicker=(buttonId,fileId,inputId,previewId)=>{const button=$('#'+buttonId),file=$('#'+fileId),input=$('#'+inputId);if(input){input.addEventListener('input',()=>updateEditorImagePreview(inputId,previewId));updateEditorImagePreview(inputId,previewId)}if(button&&file){button.onclick=()=>file.click();file.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=async()=>{input.value=await reduzirImagem(String(rd.result||''));updateEditorImagePreview(inputId,previewId)};rd.readAsDataURL(f);e.target.value='';};}};
  bindEditorImagePicker('chooseQuestionImg','questionImgFile','questionImg','questionImgPreview');
  bindEditorImagePicker('chooseHintImg','hintImgFile','hintImg','hintImgPreview');
  $('#cancelQ').onclick=()=>{editingIndex=null;addEditDraftMode='Coffee Lovers';show('home')};
  $('#addSubject').onclick=()=>{
    let mm=getSel('editMode'),raw=$('#newSubject').value.trim();
    if(!raw){toast('Digite o nome da matéria.');$('#newSubject').focus();return}
    let opts=subjectOptions(mm),existingName=opts.find(v=>v.toLocaleLowerCase('pt-BR')===raw.toLocaleLowerCase('pt-BR')),name=existingName||raw;
    let d=modeDB(mm);d.materias=Array.isArray(d.materias)?d.materias:[];
    if(!d.materias.some(v=>String(v).toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR')))d.materias.push(name);
    save(DB_KEY,DB);$('#newSubject').value='';redesenharEditor();setSel('editSubject',name);toast(existingName?'Matéria já disponível.':'Matéria adicionada.');
  };
  $('#newSubject').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#addSubject').click();}});
  $('#addArea').onclick=()=>{let mm=getSel('editMode'),a=$('#newArea').value.trim();if(a){modeDB(mm).areas[a]=fromHex($('#areaColor').value);save(DB_KEY,DB);redesenharEditor();setSel('editArea',a)}else{$('#newArea').focus()}};
  $('#newArea').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#addArea').click();}});
  $('#saveQ').onclick=saveQuestion;
}
// Trocar o modo ou criar área/matéria redesenha o formulário; isto devolve o que já estava digitado.
function redesenharEditor(){
  const campos=['f0','f1','f2','f3','f4','f5','questionImg','expectedAnswerInput','acceptedAnswersInput','hintText','hintImg','explicacaoInput','areaColor'];
  const listas=['editSubject','editArea','editType','trueFalseCorrect','editDiff','objectiveAltCount'];
  const valor=Object.fromEntries(campos.map(id=>[id,$('#'+id)?.value??''])),sel=Object.fromEntries([...listas,'objectiveCorrect'].map(id=>[id,getSel(id)]));
  renderAddEdit();
  campos.forEach(id=>{const el=$('#'+id);if(el)el.value=valor[id]});
  listas.forEach(id=>{const el=$('#'+id);if(el&&$$('.selOpt',el).some(o=>o.dataset.v===sel[id]))setSel(id,sel[id])});
  updateQuestionTypeFields();
  renderObjectiveCorrectSelect(getSel('objectiveAltCount'),sel.objectiveCorrect);
  ['questionImg','hintImg'].forEach(id=>$('#'+id)?.dispatchEvent(new Event('input')));
}
function renderObjectiveCorrectSelect(count,preferred){
  const box=$('#objectiveCorrectBox');
  if(!box)return;
  const old=$('#objectiveCorrect');
  if(old)old.remove();
  const letters=['A','B','C','D','E'].slice(0,Math.max(2,Math.min(5,Number(count)||4)));
  const selected=letters.includes(preferred)?preferred:letters[0];
  const el=makeSelect(box,'objectiveCorrect',letters,selected,0,0,500,38,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png');
  el.setAttribute('role','combobox');el.setAttribute('aria-haspopup','listbox');el.setAttribute('aria-expanded','false');el.setAttribute('aria-labelledby','objectiveCorrectLabel');el.tabIndex=0;
}
// Foto de celular em Data URL passa de 5 MB e não cabe no navegador; reduz antes de guardar.
function reduzirImagem(src){
  if(!/^data:image\/(png|jpe?g|webp)/i.test(src)||src.length<150000)return Promise.resolve(src);
  return new Promise(ok=>{
    const im=new Image();
    im.onerror=()=>ok(src);
    im.onload=()=>{
      const k=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const novo=c.toDataURL('image/webp',.82);
      ok(novo.length<src.length?novo:src);
    };
    im.src=src;
  });
}
function updateObjectiveAlternativeFields(){
  const count=Math.max(2,Math.min(5,Number(getSel('objectiveAltCount'))||4));
  $$('.objectiveAlternativeRow').forEach(row=>{row.hidden=Number(row.dataset.altIndex)>=count});
  const current=getSel('objectiveCorrect')||'A';
  renderObjectiveCorrectSelect(count,current);
}
function updateQuestionTypeFields(){
  const selected=getSel('editType')||'Objetiva';
  const type=questionType({tipo:selected});
  const objective=$('#objectiveFields'),discursive=$('#discursiveFields'),trueFalse=$('#trueFalseFields');
  if(objective)objective.hidden=type!=='objetiva';
  if(discursive)discursive.hidden=type!=='discursiva';
  if(trueFalse)trueFalse.hidden=type!=='verdadeiro_falso';
  if(type==='objetiva')updateObjectiveAlternativeFields();
}
function saveQuestion(){
  let m=getSel('editMode'),a=getSel('editArea');addEditDraftMode=m||addEditDraftMode;
  if(a==='Selecione uma Área'||!a){msg('Erro','Selecione ou adicione uma área.');return}
  const pergunta=$('#f0').value.trim();
  if(!pergunta){msg('Erro','Digite a pergunta.');return}
  const tipo=questionType({tipo:getSel('editType')||'Objetiva'});
  const {alternativas:_a,correta:_c,correta_vf:_v,resposta_esperada:_r,respostas_aceitas:_ra,question_image:_qi,...anterior}=editingIndex?(modeDB(editingIndex.mode).perguntas[editingIndex.index]||{}):{};
  let q={...anterior,explicacao:$('#explicacaoInput').value.trim(),materia:getSel('editSubject')||defaultSubjectForMode(m),area:a,tipo,pergunta,imagem_pergunta:$('#questionImg').value.trim(),dificuldade:getSel('editDiff'),dica_texto:$('#hintText').value,dica_imagem:$('#hintImg').value.trim()};
  if(tipo==='discursiva'){
    q.resposta_esperada=$('#expectedAnswerInput').value.trim();
    if(!q.resposta_esperada){msg('Erro','Digite uma resposta esperada para a questão discursiva.');return}
    q.respostas_aceitas=String($('#acceptedAnswersInput')?.value||'')
      .split(/\r?\n|;/)
      .map(v=>v.trim())
      .filter(Boolean)
      .filter(v=>normalizeDiscursiveAnswer(v)!==normalizeDiscursiveAnswer(q.resposta_esperada));
  }else if(tipo==='verdadeiro_falso'){
    q.correta_vf=(getSel('trueFalseCorrect')||'Verdadeiro')==='Verdadeiro';
  }else{
    const altCount=Math.max(2,Math.min(5,Number(getSel('objectiveAltCount'))||4));
    q.alternativas=Array.from({length:altCount},(_,i)=>String($('#f'+(i+1))?.value||'').trim());
    if(q.alternativas.some(v=>!v)){msg('Erro',`Preencha as ${altCount} alternativas da questão objetiva.`);return}
    const correctLetter=getSel('objectiveCorrect')||'A';
    const correta='ABCDE'.indexOf(correctLetter);
    if(correta<0||correta>=altCount){msg('Erro','Selecione uma resposta correta entre as alternativas disponíveis.');return}
    q.correta=correta;
  }
  let d=modeDB(m);d.materias=Array.isArray(d.materias)?d.materias:[];
  if(q.materia&&!d.materias.some(v=>String(v).toLocaleLowerCase('pt-BR')===q.materia.toLocaleLowerCase('pt-BR')))d.materias.push(q.materia);
  d.areas[a]=fromHex($('#areaColor').value);
  if(editingIndex&&editingIndex.mode===m){
    d.perguntas[editingIndex.index]=q;
  }else if(editingIndex){
    let oldModeDB=modeDB(editingIndex.mode);
    if(Array.isArray(oldModeDB.perguntas)&&editingIndex.index>=0&&editingIndex.index<oldModeDB.perguntas.length)oldModeDB.perguntas.splice(editingIndex.index,1);
    d.perguntas.push(q);
  }else d.perguntas.push(q);
  const movedMode=editingIndex&&editingIndex.mode!==m;
  const saveMsg=movedMode?(tipo==='discursiva'?'Pergunta discursiva movida e salva.':tipo==='verdadeiro_falso'?'Pergunta de Verdadeiro ou Falso movida e salva.':'Pergunta objetiva movida e salva.'):(tipo==='discursiva'?'Pergunta discursiva salva.':tipo==='verdadeiro_falso'?'Pergunta de Verdadeiro ou Falso salva.':'Pergunta objetiva salva.');
  const gravou=save(DB_KEY,DB);editingIndex=null;addEditDraftMode='Coffee Lovers';msg(gravou?'Sucesso':'Erro',gravou?saveMsg:'A memória do navegador está cheia. A pergunta vale só até fechar a página: use uma imagem menor ou limpe o histórico.',()=>show('home'))
}
function renderList(){const c=$('#listControls');c.innerHTML='';let p=POS.list||{};const modePos=p.listMode||p.spinner_game_mode_list||[794,571],areaPos=p.listArea||p.spinner_area_filter||[366,407],diffPos=p.listDiff||p.spinner_difficulty_filter||[762,410],backPos=p.btn_voltar_listar||[40,571];makeSelect(c,'listMode',MODES,'Coffee Lovers',modePos[0]??794,modePos[1]??571,180,80,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',()=>renderListRows());imgBtn(c,'btn_voltar_listar','setavoltar.png',backPos[0]??40,backPos[1]??571,126,86,()=>show('home'),'setavoltar_hover.png');makeSelect(c,'listArea',['Todas',...Object.keys(modeDB('Coffee Lovers').areas||{})],'Todas',areaPos[0]??366,areaPos[1]??407,180,80,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',renderListRows);makeSelect(c,'listDiff',['Todas','Fácil','Médio','Difícil'],'Todas',diffPos[0]??762,diffPos[1]??410,180,80,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',renderListRows);renderListRows()}
function renderListRows(){let m=getSel('listMode')||'Coffee Lovers';let p=POS.list||{};const areaPos=p.listArea||p.spinner_area_filter||[366,407];let areaSel=$('#listArea'),cur=areaSel?getSel('listArea'):'Todas';if(areaSel){let vals=['Todas',...Object.keys(modeDB(m).areas||{})];areaSel.remove();makeSelect($('#listControls'),'listArea',vals,vals.includes(cur)?cur:'Todas',areaPos[0]??366,areaPos[1]??407,180,80,'botao generico listarperguntas.png','botao generico listarperguntas_hover.png',renderListRows)}let area=getSel('listArea')||'Todas',diff=getSel('listDiff')||'Todas';let rows=(modeDB(m).perguntas||[]).map((q,i)=>({q,i})).filter(o=>(area==='Todas'||o.q.area===area)&&(diff==='Todas'||diffNorm(o.q.dificuldade)===diffNorm(diff)));$('#questionList').innerHTML=rows.map(({q,i})=>`<div class="listRow"><div class="qText"><span class="listMeta">${esc(subjectOf(q,m))} · ${esc(q.area)} · ${esc(q.dificuldade)} · ${questionTypeLabel(q)}</span>&nbsp; ${esc(q.pergunta)}</div><button class="editQ listEditBtn" data-i="${i}" type="button">Editar</button><button class="listDelBtn" data-i="${i}" type="button">Excluir</button></div>`).join('');$$('.editQ').forEach(b=>b.onclick=()=>{editingIndex={mode:m,index:+b.dataset.i};addEditDraftMode=m;show('addedit')});$$('.listDelBtn').forEach(b=>b.onclick=()=>excluirPergunta(m,+b.dataset.i))}
function confirmar(titulo,texto,acao,aoConfirmar){popup(`<div class="historyConfirmBox"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="historyDialogActions"><button id="confirmaSim" class="historyDangerBtn">${esc(acao)}</button><button id="confirmaNao" class="historyBackBtn">Cancelar</button></div></div>`,650,340);$('#confirmaNao').onclick=closePopup;$('#confirmaSim').onclick=()=>{closePopup();aoConfirmar()}}
function excluirPergunta(m,i){const q=modeDB(m).perguntas[i];if(!q)return;const t=String(q.pergunta||'');confirmar('Excluir pergunta?',`“${t.length>160?t.slice(0,160)+'…':t}” será removida do ${m} neste navegador.`,'Excluir',()=>{const lista=modeDB(m).perguntas,k=lista.indexOf(q);if(k>=0)lista.splice(k,1);save(DB_KEY,DB);renderListRows();toast('Pergunta excluída.')})}
function renderPredef(){let c=$('#predefControls');c.innerHTML='';makeSelect(c,'preSel',['Predefinições',...Object.keys(PRE)],'Predefinições',341.5-125,705*.8-60,250,60,undefined,undefined,abrirPredefinicaoSalva);makeSelect(c,'preMode',['Todas',...MODES],'Todas',683-100,705*.8-60,200,60,'botao generico telainicial.png','botao generico telainicial.png',renderPredefQuestions);makeSelect(c,'preArea',['Todas'],'Todas',956.2-100,705*.8-60,200,60,'botao generico telainicial.png','botao generico telainicial.png',renderPredefQuestions);makeSelect(c,'preDiff',['Todas','Fácil','Médio','Difícil'],'Todas',1229.4-100,705*.8-60,200,60,'botao generico telainicial.png','botao generico telainicial.png',renderPredefQuestions);let save=document.createElement('button');save.id='predefSaveBtn';save.className='stdBtn predefSaveBtn';save.style.cssText=`position:absolute;left:${683-125}px;bottom:${705*.02}px;width:250px;height:60px;background-image:url('${A['botao generico telainicial.png']}')`;save.textContent='Salvar Predefinição';save.onclick=e=>{savePredef();e.currentTarget.blur&&e.currentTarget.blur()};save.onmouseup=()=>save.blur&&save.blur();save.onmouseleave=()=>save.blur&&save.blur();c.appendChild(save);imgBtn(c,'preBack','setavoltar.png',10,10,60,60,()=>show('home'),'setavoltar_hover.png');renderPredefQuestions()}
function renderPredefQuestions(){let m=getSel('preMode')||'Todas';let modes=m==='Todas'?MODES:[m];let areas=m==='Todas'?[...new Set(MODES.flatMap(mm=>Object.keys(modeDB(mm).areas||{})))]:Object.keys(modeDB(m).areas||{});let areaEl=$('#preArea');if(areaEl){let old=getSel('preArea');areaEl.remove();makeSelect($('#predefControls'),'preArea',['Todas',...areas],areas.includes(old)?old:'Todas',956.2-100,705*.8-60,200,60,'botao generico telainicial.png','botao generico telainicial.png',renderPredefQuestions)}let area=getSel('preArea')||'Todas',diff=getSel('preDiff')||'Todas';let qs=[];modes.forEach(mm=>(modeDB(mm).perguntas||[]).forEach((q,i)=>{if((area==='Todas'||q.area===area)&&(diff==='Todas'||diffNorm(q.dificuldade)===diffNorm(diff)))qs.push({...q,_mode:mm,_i:i})}));let specialAreas=[...new Set(modes.flatMap(mm=>Object.keys(modeDB(mm).areas||{}).filter(a=>SPECIAL.has(a))))].filter(a=>area==='Todas'||a===area);let specialHtml=specialAreas.length?`<div class="predefSpecialBlock"><div class="predefSpecialTitle">Áreas especiais da roleta</div>${specialAreas.map(a=>`<label class="predefItem predefSpecialItem"><input type="checkbox" checked data-special-area="${esc(a)}"><span>${esc(a)}</span></label>`).join('')}</div>`:'';let questionHtml=qs.length?qs.map((q,idx)=>`<label class="predefItem"><input type="checkbox" checked data-idx="${idx}"><span>${esc(q.pergunta)}</span></label>`).join(''):`<div class="predefEmpty">${SPECIAL.has(area)?'Esta é uma área especial de pontuação e não possui pergunta própria.':'Nenhuma pergunta encontrada para este filtro.'}</div>`;$('#predefQuestions').innerHTML=specialHtml+questionHtml;$('#predefQuestions')._qs=qs}
function savePredef(){let qs=$('#predefQuestions')._qs||[],sel=$$('#predefQuestions input[data-idx]:checked').map(i=>qs[+i.dataset.idx]).filter(Boolean),specials=$$('#predefQuestions input[data-special-area]:checked').map(i=>i.dataset.specialArea).filter(Boolean),normalAreas=sel.map(q=>q.area).filter(Boolean),areasSelected=[...new Set([...normalAreas,...specials])];if(!sel.length){msg('Erro','Marque pelo menos uma pergunta para salvar a predefinição.');return}let name=String(prompt('Nome da predefinição:')||'').trim();if(!name)return;if(BUILTIN_PRESETS[name]){msg('Erro','Esse nome já é de uma predefinição do jogo. Escolha outro.');return}let modos=[...new Set(sel.map(q=>q._mode))],antes=PRE[name];const gravar=()=>{PRE[name]={modo:modos.length===1?modos[0]:'Coffee Lovers',perguntas:sel,areas_selected:areasSelected};if(!save(PRE_KEY,PRE)){if(antes)PRE[name]=antes;else delete PRE[name];msg('Erro','A memória do navegador está cheia e a predefinição não foi salva.');return}msg('Sucesso','Predefinição salva com as áreas selecionadas.',()=>show('home'))};if(antes)confirmar('Substituir predefinição?',`Já existe uma predefinição chamada “${name}”.`,'Substituir',gravar);else gravar()}
function abrirPredefinicaoSalva(n){const p=PRE[n];setSel('preSel','Predefinições');if(!p)return;if(BUILTIN_PRESETS[n]){toast(`${n}: ${p.perguntas.length} perguntas. Faz parte do jogo e não pode ser excluída.`);return}confirmar(n,`${(p.perguntas||[]).length} perguntas. Quer excluir esta predefinição?`,'Excluir',()=>{delete PRE[n];save(PRE_KEY,PRE);renderPredef();toast('Predefinição excluída.')})}
const historyView={query:'',sort:'newest',mode:'',selectedIndex:null,analyticsTab:'summary'};
function historyName(s,index=0){
  const custom=String(s?.history_name||s?.name||'').trim();
  if(custom)return custom;
  const mode=String(s?.game_mode||'Partida').trim()||'Partida';
  const ms=Number(s?.started_at_ms)||parseHistoryDate(s?.started_at);
  if(Number.isFinite(ms)){
    const d=new Date(ms),dd=String(d.getDate()).padStart(2,'0'),mm=String(d.getMonth()+1).padStart(2,'0'),hh=String(d.getHours()).padStart(2,'0'),mi=String(d.getMinutes()).padStart(2,'0');
    return `${mode} · ${dd}/${mm} ${hh}:${mi}`;
  }
  return `${mode} · Partida ${index+1}`;
}
function historyNorm(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR')}
function historyAccuracy(s){
  const rounds=Array.isArray(s?.rounds)?s.rounds:[];
  if(!rounds.length)return null;
  const correct=rounds.filter(r=>r?.is_correct===true).length;
  return Math.round(correct/rounds.length*100);
}
function historyScoreEntries(s){
  if(s?.final_scoreboard&&typeof s.final_scoreboard==='object')return Object.entries(s.final_scoreboard);
  return (s?.scores||[]).map((score,i)=>[`Equipe ${i+1}`,score]);
}
function historyWinner(s){
  const scores=historyScoreEntries(s).map(([name,score])=>[name,Number(score)||0]);
  if(!scores.length)return '—';
  const max=Math.max(...scores.map(x=>x[1]));
  const winners=scores.filter(x=>x[1]===max).map(x=>x[0]);
  return `${winners.join(' / ')} (${max} pts)`;
}

function historyAverage(values){
  const valid=(values||[]).map(Number).filter(Number.isFinite);
  return valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null;
}
function historyRoundTime(r){
  const n=Number(r?.answer_time_secs);return Number.isFinite(n)&&n>=0?n:null;
}
function historyTeamMetrics(s){
  const rounds=Array.isArray(s?.rounds)?s.rounds:[];
  const scores=historyScoreEntries(s);
  const teamCount=Math.max(Number(s?.num_teams)||0,scores.length,...rounds.map(r=>Number(r?.equipe)||0),0);
  const byScore=new Map(scores.map(([name,score],i)=>[i+1,{name:String(name||`Equipe ${i+1}`),score:Number(score)||0}]));
  return Array.from({length:teamCount},(_,i)=>{
    const team=i+1,teamRounds=rounds.filter(r=>Number(r?.equipe)===team),correct=teamRounds.filter(r=>r?.is_correct===true).length;
    const hints=teamRounds.filter(r=>r?.hint_used===true).length,times=teamRounds.map(historyRoundTime).filter(v=>v!==null);
    const areaMap={};
    teamRounds.forEach(r=>{const key=String(r?.area||'Sem área');const a=areaMap[key]||(areaMap[key]={total:0,correct:0});a.total++;if(r?.is_correct===true)a.correct++});
    const areas=Object.entries(areaMap).map(([area,v])=>({area,total:v.total,correct:v.correct,accuracy:v.total?Math.round(v.correct/v.total*100):0})).sort((a,b)=>b.accuracy-a.accuracy||b.total-a.total);
    const scoreRec=byScore.get(team)||{name:`Equipe ${team}`,score:Number(s?.scores?.[i])||0};
    return {team,name:scoreRec.name,score:scoreRec.score,rounds:teamRounds.length,correct,accuracy:teamRounds.length?Math.round(correct/teamRounds.length*100):0,hints,hintRate:teamRounds.length?Math.round(hints/teamRounds.length*100):0,avgTime:times.length?historyAverage(times):null,pointsFromQuestions:teamRounds.reduce((sum,r)=>sum+(Number(r?.awarded_points)||0),0),areas};
  });
}
function historyGameMetrics(s){
  const rounds=Array.isArray(s?.rounds)?s.rounds:[],teams=historyTeamMetrics(s),correct=rounds.filter(r=>r?.is_correct===true).length,hints=rounds.filter(r=>r?.hint_used===true).length,times=rounds.map(historyRoundTime).filter(v=>v!==null),totalScore=teams.reduce((sum,t)=>sum+t.score,0);
  return {rounds:rounds.length,correct,accuracy:rounds.length?correct/rounds.length*100:null,hints,hintRate:rounds.length?hints/rounds.length*100:null,avgTime:times.length?historyAverage(times):null,totalScore,avgScorePerTeam:teams.length?totalScore/teams.length:null,pointsPerRound:rounds.length?totalScore/rounds.length:null,teams};
}
function historyAreaMetrics(s){
  const map={};(s?.rounds||[]).forEach(r=>{const k=String(r?.area||'Sem área');const v=map[k]||(map[k]={area:k,total:0,correct:0,hints:0});v.total++;if(r?.is_correct===true)v.correct++;if(r?.hint_used===true)v.hints++});
  return Object.values(map).map(v=>({...v,accuracy:v.total?v.correct/v.total*100:0,hintRate:v.total?v.hints/v.total*100:0})).sort((a,b)=>b.accuracy-a.accuracy||b.total-a.total);
}
function historyMetricAverage(hist,key){
  return historyAverage((hist||[]).map(s=>historyGameMetrics(s)[key]).filter(v=>v!==null));
}
function historyRank(hist,currentIndex,key,higherBetter=true){
  const rows=(hist||[]).map((s,i)=>({i,v:historyGameMetrics(s)[key]})).filter(x=>x.v!==null&&Number.isFinite(Number(x.v)));
  rows.sort((a,b)=>higherBetter?b.v-a.v:a.v-b.v);
  const pos=rows.findIndex(x=>x.i===currentIndex);return pos<0?null:{rank:pos+1,total:rows.length,value:rows[pos].v};
}
function historyFmtMetric(value,suffix='',digits=0){
  if(value===null||value===undefined||value==='')return '—';const n=Number(value);if(!Number.isFinite(n))return '—';return `${n.toFixed(digits).replace('.',',')}${suffix}`;
}
function historyBarChart(title,rows,opts={}){
  const max=Number(opts.max)||Math.max(1,...rows.map(r=>Number(r.value)||0));
  return `<section class="historyChartCard"><div class="historyChartTitle">${esc(title)}</div><div class="historyBars">${rows.map(r=>{const value=Number(r.value)||0,p=Math.max(0,Math.min(100,max?value/max*100:0));return `<div class="historyBarRow"><div class="historyBarLabel" title="${esc(r.label)}">${esc(r.label)}</div><div class="historyBarTrack"><span style="width:${p.toFixed(2)}%"></span></div><div class="historyBarValue">${esc(r.display??historyFmtMetric(value,opts.suffix||'',opts.digits||0))}</div></div>`}).join('')}</div></section>`;
}
function historyComparisonRows(current,average){
  const defs=[['Aproveitamento','accuracy','%',0,100],['Pts por rodada','pointsPerRound','',1,null],['Média por equipe','avgScorePerTeam',' pts',1,null],['Uso de dicas','hintRate','%',0,100],['Tempo médio','avgTime','s',1,null]];
  return defs.map(([label,key,suffix,digits,fixedMax])=>{const c=current[key],a=average[key],max=fixedMax||Math.max(1,Number(c)||0,Number(a)||0);return {label,key,current:c,average:a,max,suffix,digits}});
}
function historyComparisonChart(current,average){
  return `<section class="historyCompareCard"><div class="historySectionTitle"><b>Este jogo vs. outros jogos</b><span>Métricas normalizadas para comparar partidas com quantidades diferentes de equipes e rodadas.</span></div><div class="historyCompareRows">${historyComparisonRows(current,average).map(r=>{const cp=Math.max(0,Math.min(100,(Number(r.current)||0)/r.max*100)),ap=Math.max(0,Math.min(100,(Number(r.average)||0)/r.max*100));return `<div class="historyCompareRow"><div class="historyCompareLabel">${esc(r.label)}</div><div class="historyCompareBars"><div><span>Atual</span><i><b class="current" style="width:${cp.toFixed(2)}%"></b></i><strong>${esc(historyFmtMetric(r.current,r.suffix,r.digits))}</strong></div><div><span>Hist.</span><i><b class="average" style="width:${ap.toFixed(2)}%"></b></i><strong>${esc(historyFmtMetric(r.average,r.suffix,r.digits))}</strong></div></div></div>`}).join('')}</div></section>`;
}
function historyTrendSvg(hist,currentIndex){
  const games=(hist||[]).map((s,i)=>({s,i,t:Number(s?.started_at_ms)||parseHistoryDate(s?.started_at)||i,acc:historyGameMetrics(s).accuracy})).filter(x=>x.acc!==null).sort((a,b)=>a.t-b.t);
  if(!games.length)return '<div class="historyNoData">Sem dados suficientes para tendência.</div>';
  const W=520,H=128,padX=18,padY=15,innerW=W-padX*2,innerH=H-padY*2;
  const pts=games.map((g,i)=>{const x=games.length===1?W/2:padX+i/(games.length-1)*innerW,y=padY+(100-g.acc)/100*innerH;return {...g,x,y}});
  const poly=pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  return `<svg class="historyTrendSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do aproveitamento entre partidas"><line x1="${padX}" y1="${padY}" x2="${padX}" y2="${H-padY}" class="gridAxis"/><line x1="${padX}" y1="${H-padY}" x2="${W-padX}" y2="${H-padY}" class="gridAxis"/><line x1="${padX}" y1="${padY+innerH*.5}" x2="${W-padX}" y2="${padY+innerH*.5}" class="gridLine"/><polyline points="${poly}" class="trendLine"/>${pts.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.i===currentIndex?5:3.2}" class="${p.i===currentIndex?'trendPoint current':'trendPoint'}"><title>${esc(historyName(p.s,p.i))}: ${Math.round(p.acc)}%</title></circle>`).join('')}<text x="${padX+3}" y="${padY+9}" class="trendLabel">100%</text><text x="${padX+3}" y="${H-padY-5}" class="trendLabel">0%</text></svg>`;
}
function historyInsights(s,index,hist){
  const m=historyGameMetrics(s),teams=m.teams.filter(t=>t.rounds>0||t.score!==0),areas=historyAreaMetrics(s),others=hist.filter((_,i)=>i!==index),om={accuracy:historyMetricAverage(others,'accuracy'),pointsPerRound:historyMetricAverage(others,'pointsPerRound'),avgScorePerTeam:historyMetricAverage(others,'avgScorePerTeam'),hintRate:historyMetricAverage(others,'hintRate'),avgTime:historyMetricAverage(others,'avgTime')},items=[];
  if(teams.length){
    const byScore=[...teams].sort((a,b)=>b.score-a.score),top=byScore[0],second=byScore[1];
    if(second&&top.score!==second.score)items.push(`<b>${esc(top.name)}</b> liderou o placar por <b>${historyFmtMetric(top.score-second.score,' pts',0)}</b>.`);else if(second)items.push(`O placar terminou empatado entre as equipes líderes.`);
    const byAcc=[...teams].filter(t=>t.rounds).sort((a,b)=>b.accuracy-a.accuracy);if(byAcc.length)items.push(`<b>${esc(byAcc[0].name)}</b> teve o melhor aproveitamento: <b>${byAcc[0].accuracy}%</b>.`);
    const byTime=[...teams].filter(t=>t.avgTime!==null).sort((a,b)=>a.avgTime-b.avgTime);if(byTime.length)items.push(`<b>${esc(byTime[0].name)}</b> respondeu mais rápido em média: <b>${historyFmtMetric(byTime[0].avgTime,'s',1)}</b>.`);
  }
  if(areas.length){const best=areas[0],worst=[...areas].sort((a,b)=>a.accuracy-b.accuracy||b.total-a.total)[0];items.push(`Área mais forte do jogo: <b>${esc(best.area)}</b> (${Math.round(best.accuracy)}%).`);if(worst&&worst.area!==best.area)items.push(`Área para retomar: <b>${esc(worst.area)}</b> (${Math.round(worst.accuracy)}%).`)}
  if(others.length&&om.accuracy!==null&&m.accuracy!==null){const d=m.accuracy-om.accuracy;items.push(`O aproveitamento desta partida ficou <b>${Math.abs(d).toFixed(0)} p.p.</b> ${d>=0?'acima':'abaixo'} da média dos outros jogos (${Math.round(om.accuracy)}%).`);const rank=historyRank(hist,index,'accuracy',true);if(rank)items.push(`Por aproveitamento, esta partida está em <b>${rank.rank}º de ${rank.total}</b> no histórico.`)}
  return {items,othersAverage:om};
}
function renderHistoryAnalytics(index=historyView.selectedIndex){
  const panel=$('#histAnalytics');if(!panel)return;
  const hist=load(HIST_KEY,[]);
  if(!hist.length){panel.innerHTML=`<div class="hxEmpty big">${hxIcon('spark')}<strong>Suas análises aparecem aqui</strong><span>Jogue uma partida até o fim para ver placar, desempenho por área, comparação entre jogos e destaques automáticos.</span></div>`;return}
  let i=Number(index);if(!Number.isInteger(i)||i<0||i>=hist.length)i=hist.length-1;historyView.selectedIndex=i;
  const s=hist[i],m=historyGameMetrics(s),teams=m.teams,ins=historyInsights(s,i,hist),others=hist.filter((_,idx)=>idx!==i),avg=ins.othersAverage,lead=hxLeaders(s),areas=historyAreaMetrics(s);
  const tabs=[['summary','Resumo'],['teams','Equipes'],['history','Comparação'],['insights','Destaques']];
  const active=tabs.some(([id])=>id===historyView.analyticsTab)?historyView.analyticsTab:'summary';
  const ranked=[...teams].sort((a,b)=>b.score-a.score||b.accuracy-a.accuracy),maxScore=Math.max(1,...ranked.map(t=>t.score));
  const board=ranked.length?`<section class="hxCard"><h3>${hxIcon('trophy')}Classificação</h3><ol class="hxBoard">${ranked.map((t,k)=>`<li class="${k===0&&!lead.tie?'first':''}"><span class="hxRank r${k+1}">${k+1}</span><div class="hxBoardMain"><div class="hxBoardTop"><b>${esc(t.name)}</b><span>${t.score} pts</span></div><div class="hxBar"><i style="width:${(t.score/maxScore*100).toFixed(1)}%"></i></div><small>${t.correct}/${t.rounds} acertos · ${t.accuracy}%${t.hints?` · ${t.hints} dica${t.hints>1?'s':''}`:''}</small></div></li>`).join('')}</ol></section>`:`<div class="hxNoData">Sem dados por equipe nesta partida.</div>`;
  const areaCard=`<section class="hxCard"><h3>${hxIcon('target')}Desempenho por área</h3>${areas.length?`<ul class="hxAreas">${areas.map(a=>`<li class="tone-${hxTone(a.accuracy)}"><div class="hxAreaTop"><span title="${esc(a.area)}">${esc(a.area)}</span><b>${Math.round(a.accuracy)}%</b></div><div class="hxBar"><i style="width:${Math.max(2,a.accuracy).toFixed(1)}%"></i></div><small>${a.correct} de ${a.total} ${a.total===1?'pergunta':'perguntas'}</small></li>`).join('')}</ul>`:'<div class="hxNoData">Nenhuma pergunta respondida.</div>'}</section>`;
  const tip=ins.items.length?`<div class="hxCallout">${hxIcon('spark')}<div>${ins.items.slice(0,2).map(x=>`<p>${x}</p>`).join('')}</div></div>`:'';
  const summaryBlock=`${tip}<div class="hxGrid2">${board}${areaCard}</div>`;
  const rowsOf=(key,fmt)=>teams.map(t=>({label:t.name,value:key==='avgTime'?(t.avgTime??0):t[key],display:fmt(t)}));
  const teamsBlock=teams.length?`<div class="hxGrid2">${historyBarChart('Placar por equipe',rowsOf('score',t=>`${t.score} pts`))}${historyBarChart('Aproveitamento',rowsOf('accuracy',t=>`${t.accuracy}%`),{max:100})}${historyBarChart('Tempo médio de resposta',rowsOf('avgTime',t=>t.avgTime===null?'—':historyFmtMetric(t.avgTime,'s',1)))}${historyBarChart('Uso de dicas',rowsOf('hintRate',t=>`${t.hintRate}%`),{max:100})}</div>`:`<div class="hxNoData">Sem dados por equipe nesta partida.</div>`;
  const historyBlock=`${others.length?historyComparisonChart(m,avg):`<div class="hxNoData">Salve pelo menos mais uma partida para comparar este jogo com os outros.</div>`}<section class="historyTrendCard"><div class="historySectionTitle"><b>Evolução do aproveitamento</b><span>Cada ponto é uma partida salva; o ponto maior é a selecionada.</span></div>${historyTrendSvg(hist,i)}</section>`;
  const insightsBlock=ins.items.length?`<ul class="hxInsights">${ins.items.map(x=>`<li>${hxIcon('spark')}<span>${x}</span></li>`).join('')}</ul>`:'<div class="hxNoData">Ainda não há dados suficientes para gerar destaques.</div>';
  const blocks={summary:summaryBlock,teams:teamsBlock,history:historyBlock,insights:insightsBlock};
  const dur=formatHistoryDuration(s);
  panel.innerHTML=`<header class="hxPanelHead">
    <div class="hxPanelTitle"><span class="hxEyebrow">Partida selecionada</span><h2><span>${esc(historyName(s,i))}</span><button type="button" id="histAnalyticsRename" class="hxIconBtn" aria-label="Renomear partida" title="Renomear">${hxIcon('edit')}</button></h2>
      <div class="hxMeta"><span class="hxTag">${esc(s.game_mode||'Jogo')}</span><span>${hxIcon('calendar')}${esc(hxLongDate(s))}</span>${dur&&dur!=='—'?`<span>${hxIcon('clock')}${esc(dur)}</span>`:''}<span>${hxIcon('users')}${teams.length} equipes</span></div></div>
    <div class="hxPanelActions"><button type="button" id="histAnalyticsDetails" class="hxBtn primary">${hxIcon('list')}Ver rodadas</button><button type="button" id="histAnalyticsMore" class="hxBtn">${hxIcon('download')}Exportar</button><button type="button" id="histAnalyticsDelete" class="hxIconBtn danger" aria-label="Excluir partida" title="Excluir partida">${hxIcon('trash')}</button></div>
  </header>
  <div class="hxKpis">
    <div class="hxKpi">${hxRing(m.accuracy,'lg')}<div><b>Aproveitamento</b><span>${m.correct} de ${m.rounds} acertos</span></div></div>
    <div class="hxKpi"><div class="hxKpiNum">${historyFmtMetric(m.pointsPerRound,'',1)}</div><div><b>Pontos por rodada</b><span>${m.totalScore} pts no total</span></div></div>
    <div class="hxKpi"><div class="hxKpiNum">${historyFmtMetric(m.avgTime,'s',0)}</div><div><b>Tempo médio</b><span>por resposta</span></div></div>
    <div class="hxKpi winner">${hxIcon('trophy')}<div><b>${lead.tie?'Empate':'Vencedor'}</b><span class="hxWinnerName">${esc(lead.names)}${lead.pts===null?'':` · ${lead.pts} pts`}</span></div></div>
  </div>
  <div class="hxTabs" role="tablist" aria-label="Análises da partida">${tabs.map(([id,label])=>`<button type="button" role="tab" class="hxTab ${active===id?'on':''}" aria-selected="${active===id}" data-history-tab="${id}">${esc(label)}</button>`).join('')}</div>
  <div class="hxTabBody scroll" role="tabpanel">${blocks[active]}</div>`;
  const detail=$('#histAnalyticsDetails');if(detail)detail.onclick=()=>openHist(s,i);
  const more=$('#histAnalyticsMore');if(more)more.onclick=()=>openHistoryActions(i);
  const ren=$('#histAnalyticsRename');if(ren)ren.onclick=()=>renameHistory(i);
  const delB=$('#histAnalyticsDelete');if(delB)delB.onclick=()=>deleteHistory(i);
  $$('[data-history-tab]',panel).forEach(btn=>btn.onclick=()=>{historyView.analyticsTab=btn.dataset.historyTab;renderHistoryAnalytics(i)});
  const tl=$('.hxTabs',panel);
  if(tl)tl.onkeydown=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const ids=tabs.map(t=>t[0]),k=ids.indexOf(active),n=ids[(k+(e.key==='ArrowRight'?1:-1)+ids.length)%ids.length];historyView.analyticsTab=n;renderHistoryAnalytics(i);$(`[data-history-tab="${n}"]`,panel)?.focus()};
}
function historyAnswerDisplay(r,value){
  if(value===null||value===undefined||value==='')return '—';
  const type=questionType({tipo:r?.question_type||'objetiva'});
  if(type==='objetiva'){
    const n=Number(value);
    if(Array.isArray(r?.alternativas)&&r.alternativas[n]!==undefined)return String(r.alternativas[n]);
    if(Number.isInteger(n)&&n>=0&&n<26)return String.fromCharCode(65+n);
  }
  return String(value);
}
function historyRoundsCount(s){return Array.isArray(s?.rounds)?s.rounds.length:0}
function historyFileName(value,fallback='historico_roleta'){
  const clean=String(value||fallback).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,70);
  return clean||fallback;
}
function historyTextLines(s,index=0){
  return [
    historyName(s,index),
    `Início: ${s.started_at||'—'}`,
    `Fim: ${s.ended_at||'—'}`,
    `Modo: ${s.game_mode||'—'}`,
    `Equipes: ${s.num_teams||'—'}`,
    `Tempo por questão: ${s.time_limit_secs||'—'}s`,
    `Duração: ${formatHistoryDuration(s)}`,
    `Vencedor: ${historyWinner(s)}`,
    `Placares: ${historyScoreEntries(s).map(([n,v])=>`${n}: ${v}`).join(' | ')||'—'}`,
    `Matérias: ${(s.subjects_selected||[]).join(', ')||'Todas disponíveis'}`,
    `Áreas: ${(s.areas_selected||[]).join(', ')||'—'}`,
    `Dificuldades: ${(s.difficulties_selected||[]).join(', ')||'—'}`,
    '',
    ...(s.rounds||[]).map((r,i)=>{
      const type=questionTypeLabel(r.question_type||'objetiva');
      return `${String(i+1).padStart(2,'0')}. [Equipe ${r.equipe||'—'} | ${r.materia||''} | ${r.area||''} | ${r.difficulty||''} | ${type}]\n    Pergunta: ${r.question||''}\n    Resposta: ${historyAnswerDisplay(r,r.answer_marked)} | Gabarito: ${historyAnswerDisplay(r,r.correct_answer)} | Resultado: ${r.is_correct?'Certo':'Errado'} | Pontos: ${r.awarded_points??0}\n    Dica: ${r.hint_used?'Sim':'Não'} | Tempo: ${r.answer_time_secs??'—'} s`;
    })
  ];
}
function historyToSheet(s,index=0){
  if(!window.XLSXLite)throw new Error('Exportador XLSX indisponível');
  const C=window.XLSXLite.cell;
  const rounds=Array.isArray(s.rounds)?s.rounds:[];
  const rows=[
    [C(historyName(s,index),'title')],
    [C('Início','label'),s.started_at||'—',C('Fim','label'),s.ended_at||'—',C('Duração','label'),formatHistoryDuration(s)],
    [C('Modo','label'),s.game_mode||'—',C('Equipes','label'),Number(s.num_teams)||0,C('Tempo/questão','label'),`${s.time_limit_secs||'—'}s`],
    [C('Vencedor','label'),historyWinner(s),C('Rodadas','label'),rounds.length,C('Aproveitamento','label'),historyAccuracy(s)==null?'—':`${historyAccuracy(s)}%`],
    [C('Placares','label'),historyScoreEntries(s).map(([n,v])=>`${n}: ${v}`).join(' | ')||'—'],
    [C('Matérias','label'),(s.subjects_selected||[]).join(', ')||'Todas disponíveis'],
    [C('Áreas','label'),(s.areas_selected||[]).join(', ')||'—'],
    [C('Dificuldades','label'),(s.difficulties_selected||[]).join(', ')||'—'],
    [],
    ['Rodada','Equipe','Matéria','Área','Dificuldade','Tipo','Pergunta','Resposta marcada','Gabarito / esperada','Resultado','Dica usada','Pontos base','Pontos obtidos','Tempo (s)'].map(v=>C(v,'header')),
    ...rounds.map((r,i)=>[
      i+1,
      r.equipe??'',
      r.materia||'',
      r.area||'',
      r.difficulty||'',
      questionTypeLabel(r.question_type||'objetiva'),
      r.question||'',
      historyAnswerDisplay(r,r.answer_marked),
      historyAnswerDisplay(r,r.correct_answer),
      C(r.is_correct?'Certo':'Errado',r.is_correct?'good':'bad'),
      r.hint_used?'Sim':'Não',
      Number(r.base_points)||0,
      Number(r.awarded_points)||0,
      Number(r.answer_time_secs)||0
    ])
  ];
  return {name:historyName(s,index),rows,colWidths:[8,10,16,22,14,18,48,28,28,14,12,12,14,11],merges:['A1:N1','B5:N5','B6:N6','B7:N7','B8:N8'],freezeRows:10};
}
function historySummarySheet(hist){
  const C=window.XLSXLite.cell;
  const sessions=hist.map((s,i)=>({s,i})).reverse();
  const rows=[
    [C('Histórico — Roleta Química do Café','title')],
    [`Exportado em ${new Date().toLocaleString('pt-BR')}`],
    [],
    ['Nome','Data','Modo','Equipes','Rodadas','Acertos','Aproveitamento','Duração','Vencedor'].map(v=>C(v,'header')),
    ...sessions.map(({s,i})=>{
      const rounds=s.rounds||[],correct=rounds.filter(r=>r?.is_correct===true).length,acc=historyAccuracy(s);
      return [historyName(s,i),s.started_at||'—',s.game_mode||'—',Number(s.num_teams)||0,rounds.length,correct,acc==null?'—':`${acc}%`,formatHistoryDuration(s),historyWinner(s)];
    })
  ];
  return {name:'Resumo',rows,colWidths:[34,22,18,10,10,10,16,16,28],merges:['A1:I1'],freezeRows:4};
}
function downloadBlob(name,blob){
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)
}
function exportHistoryXlsx(s,index=0){
  try{
    const blob=window.XLSXLite.createWorkbookBlob([historyToSheet(s,index)]);
    downloadBlob(`${historyFileName(historyName(s,index))}.xlsx`,blob);
    toast('Planilha exportada.');
  }catch(e){console.error(e);toast('Não foi possível exportar a planilha.')}
}
function exportAllHistoryXlsx(){
  const hist=load(HIST_KEY,[]);
  if(!hist.length){toast('Nenhum histórico para exportar.');return}
  try{
    const sessions=hist.map((s,i)=>({s,i})).reverse();
    const sheets=[historySummarySheet(hist),...sessions.map(({s,i})=>historyToSheet(s,i))];
    const blob=window.XLSXLite.createWorkbookBlob(sheets);
    downloadBlob(`historico_roleta_${new Date().toISOString().slice(0,10)}.xlsx`,blob);
    toast(`Exportadas ${hist.length} partidas em uma planilha.`);
  }catch(e){console.error(e);toast('Não foi possível exportar o histórico.')}
}
function exportHistoryCsv(s,index=0){
  const header=['Rodada','Equipe','Matéria','Área','Dificuldade','Tipo','Pergunta','Resposta marcada','Gabarito / esperada','Resultado','Dica usada','Pontos base','Pontos obtidos','Tempo (s)'];
  const rows=(s.rounds||[]).map((r,i)=>[i+1,r.equipe,r.materia||'',r.area||'',r.difficulty||'',questionTypeLabel(r.question_type||'objetiva'),r.question||'',historyAnswerDisplay(r,r.answer_marked),historyAnswerDisplay(r,r.correct_answer),r.is_correct?'Certo':'Errado',r.hint_used?'Sim':'Não',r.base_points??'',r.awarded_points??'',r.answer_time_secs??'']);
  const csv=[header,...rows].map(row=>row.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(';')).join('\n');
  download(`${historyFileName(historyName(s,index))}.csv`,'\ufeff'+csv,'text/csv;charset=utf-8');
}
function exportHistoryTxt(s,index=0){download(`${historyFileName(historyName(s,index))}.txt`,historyTextLines(s,index).join(String.fromCharCode(10)),'text/plain;charset=utf-8')}
function renameHistory(index){
  const hist=load(HIST_KEY,[]),s=hist[index];if(!s)return;
  const current=historyName(s,index);
  popup(`<div class="historyRenameBox"><h2>Renomear partida</h2><p>Esse nome também será usado como nome da aba ao exportar o Excel.</p><input id="historyRenameInput" maxlength="90" value="${esc(current)}" aria-label="Novo nome"><div class="historyDialogActions"><button id="historyRenameSave" class="historyPrimaryBtn">Salvar nome</button><button id="historyRenameCancel" class="historyBackBtn">Cancelar</button></div></div>`,620,340);
  const input=$('#historyRenameInput');setTimeout(()=>{input?.focus();input?.select()},30);
  $('#historyRenameCancel').onclick=closePopup;
  const commit=()=>{const name=String(input?.value||'').trim();if(!name){toast('Digite um nome para a partida.');return}hist[index]={...s,history_name:name};save(HIST_KEY,hist);closePopup();renderHistory();toast('Histórico renomeado.')};
  $('#historyRenameSave').onclick=commit;if(input)input.onkeydown=e=>{if(e.key==='Enter')commit()};
}
function deleteHistory(index){
  const hist=load(HIST_KEY,[]),s=hist[index];if(!s)return;
  popup(`<div class="historyConfirmBox"><h2>Excluir histórico?</h2><p>“${esc(historyName(s,index))}” será removido permanentemente deste dispositivo.</p><div class="historyDialogActions"><button id="historyDeleteConfirm" class="historyDangerBtn">Excluir</button><button id="historyDeleteCancel" class="historyBackBtn">Cancelar</button></div></div>`,620,320);
  $('#historyDeleteCancel').onclick=closePopup;
  $('#historyDeleteConfirm').onclick=()=>{hist.splice(index,1);save(HIST_KEY,hist);closePopup();renderHistory();toast('Histórico removido.')};
}
function clearAllHistory(){
  const hist=load(HIST_KEY,[]);if(!hist.length){toast('O histórico já está vazio.');return}
  popup(`<div class="historyConfirmBox"><h2>Limpar todo o histórico?</h2><p>As ${hist.length} partidas salvas serão apagadas deste dispositivo. Se quiser guardar uma cópia, exporte tudo antes.</p><div class="historyDialogActions"><button id="historyClearConfirm" class="historyDangerBtn">Apagar tudo</button><button id="historyClearCancel" class="historyBackBtn">Cancelar</button></div></div>`,650,330);
  $('#historyClearCancel').onclick=closePopup;
  $('#historyClearConfirm').onclick=()=>{save(HIST_KEY,[]);closePopup();renderHistory();toast('Histórico limpo.')};
}
function openHistoryActions(index){
  const hist=load(HIST_KEY,[]),s=hist[index];if(!s)return;
  popup(`<div class="historyQuickActionsBox"><h2>${esc(historyName(s,index))}</h2><p>Escolha uma ação para esta partida.</p><div class="historyQuickActionsGrid"><button id="histActRename" class="historyPrimaryBtn">Renomear</button><button id="histActXlsx" class="historyPrimaryBtn">Exportar Excel</button><button id="histActCsv" class="historyPrimaryBtn">Exportar CSV</button><button id="histActTxt" class="historyPrimaryBtn">Exportar TXT</button><button id="histActDelete" class="historyDangerBtn">Excluir</button><button id="histActCancel" class="historyBackBtn">Fechar</button></div></div>`,620,360);
  $('#histActCancel').onclick=closePopup;
  $('#histActRename').onclick=()=>{closePopup();renameHistory(index)};
  $('#histActXlsx').onclick=()=>{closePopup();exportHistoryXlsx(s,index)};
  $('#histActCsv').onclick=()=>{closePopup();exportHistoryCsv(s,index)};
  $('#histActTxt').onclick=()=>{closePopup();exportHistoryTxt(s,index)};
  $('#histActDelete').onclick=()=>{closePopup();deleteHistory(index)};
}
/* ===== HISTÓRICO v3 — lista compacta + painel de análise (estilos em history-ui.css) ===== */
const HX_ICONS={
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  download:'<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  trash:'<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trophy:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5"/><path d="M12 17h.01"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  more:'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'
};
function hxIcon(n){return `<svg class="hxI" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${HX_ICONS[n]||''}</svg>`}
function hxTone(p){return p===null||p===undefined||!Number.isFinite(Number(p))?'none':p>=70?'good':p>=50?'mid':'low'}
function hxRing(p,size=''){const v=p===null||p===undefined||!Number.isFinite(Number(p))?null:Math.round(p);return `<span class="hxRing ${size} tone-${hxTone(v)}" style="--p:${v??0}" role="img" aria-label="Aproveitamento ${v===null?'sem dados':v+'%'}"><b>${v===null?'—':v+'%'}</b></span>`}
function hxMs(s){return Number(s?.started_at_ms)||parseHistoryDate(s?.started_at)||0}
function hxShortDate(s){const ms=hxMs(s);if(!ms)return '';const d=new Date(ms);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' · '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function hxLongDate(s){const ms=hxMs(s);if(!ms)return s?.started_at||'Data não registrada';return new Date(ms).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})+', '+new Date(ms).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function hxMonth(s){const ms=hxMs(s);if(!ms)return 'Sem data';const t=new Date(ms).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});return t.charAt(0).toUpperCase()+t.slice(1)}
function hxLeaders(s){
  const teams=historyGameMetrics(s).teams;if(!teams.length)return {names:'—',pts:null,tie:false};
  const max=Math.max(...teams.map(t=>t.score)),top=teams.filter(t=>t.score===max);
  return {names:top.map(t=>t.name).join(' / '),pts:max,tie:top.length>1};
}

function renderHistory(){
  const hist=load(HIST_KEY,[]),rounds=hist.flatMap(s=>Array.isArray(s.rounds)?s.rounds:[]),correct=rounds.filter(r=>r?.is_correct===true).length,totalSecs=hist.reduce((sum,s)=>sum+(historyDurationSeconds(s)||0),0),avg=rounds.length?Math.round(correct/rounds.length*100):null;
  const stats=$('#histStats');
  if(stats)stats.innerHTML=[
    ['list',hist.length,hist.length===1?'Partida salva':'Partidas salvas',''],
    ['question',rounds.length,'Perguntas respondidas',rounds.length?`${correct} acertos`:''],
    ['target',avg==null?'—':`${avg}%`,'Aproveitamento geral',avg==null?'':`tone-${hxTone(avg)}`],
    ['clock',formatHistoryDuration({duration_secs:totalSecs}),'Tempo total de jogo','']
  ].map(([ic,v,l,extra],i)=>`<div class="hxStat ${i===2?extra:''}">${hxIcon(ic)}<div><div class="hxStatValue">${esc(v)}</div><div class="hxStatLabel">${esc(l)}${i===1&&extra?` · <span>${esc(extra)}</span>`:''}</div></div></div>`).join('');
  const search=$('#histSearch'),sort=$('#histSort');
  if(search){search.value=historyView.query;search.oninput=e=>{historyView.query=e.target.value;renderHistoryRows()}}
  if(sort){sort.value=historyView.sort;sort.onchange=e=>{historyView.sort=e.target.value;renderHistoryRows()}}
  $('#histBack').onclick=()=>show('home');
  const exp=$('#histExportAll');if(exp){exp.onclick=exportAllHistoryXlsx;exp.disabled=!hist.length}
  const del=$('#histDeleteAll');if(del){del.onclick=clearAllHistory;del.disabled=!hist.length}
  // filtros rápidos por modo de jogo
  const modes={};hist.forEach(s=>{const m=String(s.game_mode||'Jogo');modes[m]=(modes[m]||0)+1});
  if(historyView.mode&&!modes[historyView.mode])historyView.mode='';
  const chips=$('#histFilters');
  if(chips){
    const list=Object.entries(modes).sort((a,b)=>b[1]-a[1]);
    chips.hidden=list.length<2;
    chips.innerHTML=[['','Todos',hist.length],...list.map(([m,n])=>[m,m,n])].map(([val,label,n])=>`<button type="button" class="hxChip ${historyView.mode===val?'on':''}" data-mode="${esc(val)}" aria-pressed="${historyView.mode===val}">${esc(label)} <span>${n}</span></button>`).join('');
    $$('[data-mode]',chips).forEach(b=>b.onclick=()=>{historyView.mode=b.dataset.mode;renderHistory()});
  }
  renderHistoryRows();
  renderHistoryAnalytics();
}
function selectHistoryForAnalytics(index){
  historyView.selectedIndex=index;
  historyView.analyticsTab='summary';
  renderHistoryRows();
  renderHistoryAnalytics(index);
}
function renderHistoryRows(){
  const list=$('#histList');if(!list)return;
  const hist=load(HIST_KEY,[]),query=historyNorm(historyView.query).trim();
  if(hist.length&&(historyView.selectedIndex===null||historyView.selectedIndex<0||historyView.selectedIndex>=hist.length))historyView.selectedIndex=hist.length-1;
  let entries=hist.map((s,index)=>({s,index}));
  if(historyView.mode)entries=entries.filter(({s})=>String(s.game_mode||'Jogo')===historyView.mode);
  if(query)entries=entries.filter(({s,index})=>historyNorm([historyName(s,index),s.started_at,s.ended_at,s.game_mode,(s.subjects_selected||[]).join(' '),(s.areas_selected||[]).join(' '),historyWinner(s)].join(' ')).includes(query));
  entries.sort((a,b)=>{
    if(historyView.sort==='oldest')return hxMs(a.s)-hxMs(b.s);
    if(historyView.sort==='name')return historyName(a.s,a.index).localeCompare(historyName(b.s,b.index),'pt-BR');
    if(historyView.sort==='mode')return String(a.s.game_mode||'').localeCompare(String(b.s.game_mode||''),'pt-BR')||historyName(a.s,a.index).localeCompare(historyName(b.s,b.index),'pt-BR');
    return hxMs(b.s)-hxMs(a.s);
  });
  const count=$('#histCount');
  if(count)count.textContent=hist.length&&entries.length!==hist.length?`${entries.length} de ${hist.length}`:'';
  if(!entries.length){
    list.innerHTML=hist.length
      ?`<div class="hxEmpty small">${hxIcon('search')}<strong>Nenhuma partida encontrada</strong><span>Tente outro termo ou limpe os filtros.</span><button type="button" class="hxBtn" id="histClearFilters">Limpar filtros</button></div>`
      :`<div class="hxEmpty">${hxIcon('list')}<strong>Nenhuma partida salva ainda</strong><span>Quando você encerrar um jogo, o resultado completo aparece aqui.</span></div>`;
    const cf=$('#histClearFilters');if(cf)cf.onclick=()=>{historyView.query='';historyView.mode='';renderHistory()};
    return;
  }
  const byDate=historyView.sort==='newest'||historyView.sort==='oldest';
  let lastGroup='';
  list.innerHTML=entries.map(({s,index})=>{
    const rounds=historyRoundsCount(s),acc=historyAccuracy(s),selected=index===historyView.selectedIndex,lead=hxLeaders(s),custom=!!String(s?.history_name||s?.name||'').trim();
    const group=byDate?hxMonth(s):'';
    const head=group&&group!==lastGroup?`<div class="hxGroup" role="presentation">${esc(group)}</div>`:'';
    lastGroup=group||lastGroup;
    const meta=[custom?`<span class="hxTag">${esc(s.game_mode||'Jogo')}</span>`:'',custom?esc(hxShortDate(s)):'',`${s.num_teams||historyTeamMetrics(s).length||'—'} equipes`,`${rounds} ${rounds===1?'rodada':'rodadas'}`].filter(Boolean).join('<i>·</i>');
    return `${head}<div class="hxRow ${selected?'selected':''} tone-${hxTone(acc)}" role="option" aria-selected="${selected}" tabindex="${selected?0:-1}" data-select="${index}">${hxRing(acc)}<div class="hxRowMain"><div class="hxRowTitle">${esc(historyName(s,index))}</div><div class="hxRowMeta">${meta}</div><div class="hxRowWinner">${hxIcon('trophy')}<span>${lead.tie?'Empate · ':''}${esc(lead.names)}${lead.pts===null?'':` · <b>${lead.pts} pts</b>`}</span></div></div><button type="button" class="hxRowMore" data-act="more" data-i="${index}" aria-label="Mais ações para ${esc(historyName(s,index))}" title="Renomear, exportar ou excluir">${hxIcon('more')}</button></div>`;
  }).join('');
  $$('[data-select]',list).forEach(el=>{
    el.onclick=()=>selectHistoryForAnalytics(+el.dataset.select);
    el.ondblclick=()=>{const i=+el.dataset.select,s=hist[i];if(s)openHist(s,i)};
  });
  $$('[data-act]',list).forEach(btn=>btn.onclick=e=>{e.stopPropagation();const i=+btn.dataset.i;if(hist[i])openHistoryActions(i)});
  // teclado: ↑/↓ troca a partida, Enter abre as rodadas, Delete exclui
  list.onkeydown=e=>{
    const rows=$$('.hxRow',list);if(!rows.length)return;
    const pos=rows.findIndex(r=>+r.dataset.select===historyView.selectedIndex);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const next=rows[Math.max(0,Math.min(rows.length-1,(pos<0?0:pos)+(e.key==='ArrowDown'?1:-1)))];
      selectHistoryForAnalytics(+next.dataset.select);
      const again=$(`.hxRow[data-select="${historyView.selectedIndex}"]`,list);if(again){again.focus({preventScroll:true});again.scrollIntoView({block:'nearest'})}
    }else if(e.key==='Enter'&&e.target.classList.contains('hxRow')){
      const i=+e.target.dataset.select;if(hist[i])openHist(hist[i],i);
    }else if((e.key==='Delete'||e.key==='Backspace')&&e.target.classList.contains('hxRow')){
      e.preventDefault();deleteHistory(+e.target.dataset.select);
    }
  };
  const sel=$('.hxRow.selected',list);if(sel&&!list.dataset.scrolled){sel.scrollIntoView({block:'nearest'});list.dataset.scrolled='1'}
}
function openHist(s,index=0){
  const rounds=Array.isArray(s.rounds)?s.rounds:[],acc=historyAccuracy(s),scores=historyScoreEntries(s),correct=rounds.filter(r=>r?.is_correct===true).length;
  const table=rounds.length?`<table class="historyDetailTable"><thead><tr><th>#</th><th>Equipe</th><th>Área / tipo</th><th>Pergunta</th><th>Resposta</th><th>Gabarito</th><th>Resultado</th><th>Pontos</th></tr></thead><tbody>${rounds.map((r,i)=>`<tr class="${r.is_correct?'isCorrect':'isWrong'}"><td>${i+1}</td><td>${esc(r.equipe??'—')}</td><td>${esc(r.area||'—')}<br><small>${esc(questionTypeLabel(r.question_type||'objetiva'))} · ${esc(r.difficulty||'')}</small></td><td>${esc(r.question||'')}</td><td>${esc(historyAnswerDisplay(r,r.answer_marked))}</td><td>${esc(historyAnswerDisplay(r,r.correct_answer))}</td><td><span class="historyDetailResult ${r.is_correct?'ok':'bad'}">${r.is_correct?'Certo':'Errado'}</span>${r.hint_used?'<br><small>com dica</small>':''}</td><td>${esc(r.awarded_points??0)}</td></tr>`).join('')}</tbody></table>`:`<div class="historyEmpty" style="height:150px"><strong>Sem rodadas registradas</strong><span>Esta sessão não possui respostas salvas.</span></div>`;
  popup(`<div class="historyDetail"><div class="historyDetailHead"><div class="historyDetailHeadText"><div class="historyDetailTitle">${esc(historyName(s,index))}</div><div class="historyDetailSub">${esc(s.started_at||'—')} · ${esc(s.game_mode||'Jogo')} · ${esc((s.subjects_selected||[]).join(', ')||'Todas as matérias')}</div></div><button id="closeH" class="historyBackBtn">Fechar</button></div><div class="historyDetailSummary"><div class="historyDetailKpi"><b>${rounds.length}</b><span>Rodadas</span></div><div class="historyDetailKpi"><b>${correct}/${rounds.length}</b><span>Acertos</span></div><div class="historyDetailKpi"><b>${acc==null?'—':acc+'%'}</b><span>Aproveitamento</span></div><div class="historyDetailKpi"><b>${esc(formatHistoryDuration(s))}</b><span>Duração</span></div></div><div class="historyScores">${scores.map(([n,v])=>`<span class="historyScoreChip">${esc(n)} <b>${esc(v)} pts</b></span>`).join('')}</div><div class="historyDetailTableWrap">${table}</div><div class="historyDetailActions"><button id="histRenameDetail" class="historyDetailBtn">Renomear</button><button id="exportXlsx" class="historyDetailBtn">Exportar Excel</button><button id="exportCsv" class="historyDetailBtn">CSV</button><button id="exportTxt" class="historyDetailBtn">TXT</button><button id="deleteHistDetail" class="historyDetailBtn danger">Excluir histórico</button></div></div>`,1120,620,'popup genérico HD.png');
  $('#closeH').onclick=closePopup;
  // filtro rápido das rodadas: ajuda a revisar só o que a turma errou
  const tbl=$('.historyDetailTable');
  if(tbl&&rounds.length){
    const wrong=rounds.length-correct,bar=document.createElement('div');
    bar.className='hxRoundFilter';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filtrar rodadas');
    bar.innerHTML=[['all',`Todas (${rounds.length})`],['wrong',`Só erros (${wrong})`],['right',`Só acertos (${correct})`]].map(([k,l],n)=>`<button type="button" data-f="${k}" class="${n?'':'on'}" aria-pressed="${!n}">${l}</button>`).join('');
    const holder=tbl.parentElement;holder.parentElement.insertBefore(bar,holder);
    $$('[data-f]',bar).forEach(b=>b.onclick=()=>{
      $$('[data-f]',bar).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
      tbl.classList.toggle('onlyWrong',b.dataset.f==='wrong');tbl.classList.toggle('onlyRight',b.dataset.f==='right');
    });
  }
  $('#histRenameDetail').onclick=()=>renameHistory(index);
  $('#exportXlsx').onclick=()=>exportHistoryXlsx(s,index);
  $('#exportCsv').onclick=()=>exportHistoryCsv(s,index);
  $('#exportTxt').onclick=()=>download(`${historyFileName(historyName(s,index))}.txt`,historyTextLines(s,index).join('\n'),'text/plain;charset=utf-8');
  $('#deleteHistDetail').onclick=()=>deleteHistory(index);
}
function download(name,txt,type){let b=new Blob([txt],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
/* ===== CRÉDITOS CINEMATOGRÁFICOS (estilos em credits-cinematic.css) ===== */
const CREDIT_NAMES=['Lucas','Angel','Fabio','Viviane'];
const creditFx={raf:0,running:false,parts:null,ctx:null,figs:[],figTick:0,lastPaint:-Infinity,staticDustMode:null,touchTimer:0,open:-1,lastPointer:-1e9,light:{x:683,y:40,tx:683,ty:40},keys:false};
function creditsReducedMotion(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function creditShortName(n){const w=String(n||'').trim().split(/\s+/);return w.length>1?w[0]+' '+w[w.length-1]:(w[0]||'')}
function ensureCreditsScene(){
  const sec=$('#credits');
  if(sec.dataset.cine)return sec;
  sec.dataset.cine='1';
  const layer=(cls,html='')=>{const d=document.createElement('div');d.className=cls;d.setAttribute('aria-hidden','true');d.innerHTML=html;return d};
  $('.bg',sec).after(layer('cGrade'),layer('cGlassSweep'),layer('cRays','<i></i><i></i><i></i><i></i><i></i>'),layer('cFloorGlow'),layer('cDim'));
  const title=$('.creditTitle',sec);
  title.setAttribute('role','heading');title.setAttribute('aria-level','1');title.setAttribute('aria-label','Créditos');
  title.innerHTML=`<span class="cEyebrow" aria-hidden="true">Ciência em cada giro</span><span class="cTitleWord" aria-hidden="true">${[...'Créditos'].map((ch,i)=>`<span class="cLetter" style="--i:${i}">${ch}</span>`).join('')}<span class="cFlare"></span></span><span class="cTitleRule" aria-hidden="true"></span><span class="cHint" aria-hidden="true">Toque em alguém para abrir sua ficha</span>`;
  const canvas=document.createElement('canvas');canvas.className='cDust';canvas.width=1366;canvas.height=705;canvas.setAttribute('aria-hidden','true');
  sec.append(layer('cLantern'),canvas,layer('cVignette'),layer('cGrain'),layer('cBar top'),layer('cBar bottom'));
  creditFx.ctx=canvas.getContext('2d');
  const st=$('#stage');
  sec.addEventListener('pointermove',e=>{
    const r=st.getBoundingClientRect();if(!r.width)return;
    creditFx.light.tx=(e.clientX-r.left)*1366/r.width;
    creditFx.light.ty=(e.clientY-r.top)*705/r.height;
    creditFx.lastPointer=performance.now();
  });
  // fora da tela (ou no toque, que não tem hover) a luz volta a passear sozinha
  sec.addEventListener('pointerleave',()=>{creditFx.lastPointer=-1e9});
  sec.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')creditFx.lastPointer=performance.now()-9000});
  if(!creditFx.keys){
    creditFx.keys=true;
    document.addEventListener('keydown',e=>{
      if(creditFx.open<0||current!=='credits')return;
      if(e.key==='Escape'){e.preventDefault();closeCredit(false,true)}
      else if(e.key==='ArrowRight'){e.preventDefault();openCredit(creditFx.open+1,1)}
      else if(e.key==='ArrowLeft'){e.preventDefault();openCredit(creditFx.open-1,-1)}
    });
  }
  return sec;
}
function makeCreditParticles(){
  const R=Math.random,P=[];
  for(let i=0;i<75;i++)P.push({k:0,x:R()*1366,y:R()*705,r:.5+R()*1.6,vx:(R()-.5)*.14,vy:-.05-R()*.2,a:.25+R()*.5,ph:R()*6.28});
  for(let i=0;i<14;i++)P.push({k:1,x:R()*1366,y:R()*705,r:8+R()*22,vx:(R()-.5)*.08,vy:-.03-R()*.08,a:.05+R()*.09,ph:R()*6.28,c:R()<.6?'255,214,150':'190,150,235'});
  for(let i=0;i<7;i++)P.push({k:2,x:R()*1366,y:R()*520,r:9+R()*13,vx:(R()-.5)*.1,vy:-.04-R()*.06,a:.07+R()*.08,ph:R()*6.28,rot:R()*6.28,vr:(R()-.5)*.004});
  return P;
}
function drawCreditDust(t,move,step=1){
  const ctx=creditFx.ctx;if(!ctx)return;
  const P=creditFx.parts||(creditFx.parts=makeCreditParticles()),L=creditFx.light;
  ctx.clearRect(0,0,1366,705);ctx.globalCompositeOperation='lighter';
  for(const p of P){
    if(move){
      p.x+=(p.vx+Math.sin(t/2400+p.ph)*.08)*step;p.y+=p.vy*step;
      if(p.k===2)p.rot+=p.vr*step;
      if(p.y<-40){p.y=745;p.x=Math.random()*1366}
      if(p.x<-40)p.x=1406;else if(p.x>1406)p.x=-40;
    }
    const d=Math.hypot(p.x-L.x,p.y-L.y),boost=1+Math.max(0,1-d/380)*2.4;
    const al=Math.min(1,p.a*(.55+.45*Math.sin(t/950+p.ph))*boost);
    if(p.k===0){
      ctx.fillStyle=`rgba(255,234,196,${al})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);ctx.fill();
    }else if(p.k===1){
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      g.addColorStop(0,`rgba(${p.c},${al})`);g.addColorStop(.6,`rgba(${p.c},${al*.45})`);g.addColorStop(1,`rgba(${p.c},0)`);
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);ctx.fill();
    }else{
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
      ctx.strokeStyle=`rgba(255,226,175,${al})`;ctx.lineWidth=1.1;ctx.beginPath();
      for(let k=0;k<6;k++){const a=k*1.0472;ctx[k?'lineTo':'moveTo'](Math.cos(a)*p.r,Math.sin(a)*p.r)}
      ctx.closePath();ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,p.r*.52,0,6.2832);ctx.stroke();
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation='source-over';
}
// Cada foto tem uma margem transparente diferente abaixo dos pés, e nem todo mundo está
// de frente (um pé pode estar mais atrás). Mede cada sola separadamente — perfil da borda
// inferior coluna a coluna — para ancorar sombras e luz exatamente no chão.
const creditFeet={};
function creditFeetOf(n){
  if(creditFeet[n])return creditFeet[n];
  return creditFeet[n]=new Promise(res=>{
    const im=new Image();
    im.onload=()=>{try{
      const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');
      c.width=w;c.height=h;
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
      const d=g.getImageData(0,0,w,h).data,low=new Array(w).fill(-1);
      // perfil da parte opaca, linha a linha (ignora a margem transparente) — o feixe é
      // dimensionado para envolver o corpo inteiro, não só os pés
      const rows=[];let bx0=w,bx1=-1;
      for(let y=0;y<h;y+=3){
        let a=0;while(a<w&&d[(y*w+a)*4+3]<=128)a++;
        if(a>=w)continue;
        let b=w-1;while(b>a&&d[(y*w+b)*4+3]<=128)b--;
        rows.push([y,a,b]);if(a<bx0)bx0=a;if(b>bx1)bx1=b;
      }
      let top=h;
      for(let x=0;x<w;x++){
        let y=h-1;while(y>=0&&d[(y*w+x)*4+3]<=128)y--;low[x]=y;
        if(y>=0){let t=0;while(t<y&&d[(t*w+x)*4+3]<=128)t++;if(t<top)top=t}
      }
      const bot=Math.max(...low);
      if(bot<=top)return res(null);
      // colunas cuja borda inferior está perto do chão = sapatos; agrupa colunas vizinhas
      const near=bot-Math.max(6,(bot-top)*.1),feet=[];let cur=null,gap=0;
      for(let x=0;x<=w;x++){
        if(x<w&&low[x]>=near){
          if(!cur)cur={x0:x,x1:x,y:low[x]};else{cur.x1=x;cur.y=Math.max(cur.y,low[x])}
          gap=0;
        }else if(cur&&(++gap>3||x===w)){feet.push(cur);cur=null;gap=0}
      }
      const ok=feet.filter(f=>f.x1-f.x0>=6).slice(0,3);
      if(!ok.length)return res(null);
      res({w,h,feet:ok,bot,rows,bx0,bx1});
    }catch(e){res(null)}};
    im.onerror=()=>res(null);
    im.src=A[n+'.png']||'';
  });
}
function applyCreditFeet(b){
  const f=b._feet,rig=$('.cRig',b),W=b.offsetWidth,H=b.offsetHeight;
  if(!f||!rig||!W||!H)return;
  const sc=Math.min(W/f.w,H/f.h),ox=(W-f.w*sc)/2,oy=(H-f.h*sc)/2;
  const px=v=>v.toFixed(1)+'px',X=x=>ox+x*sc,Y=y=>oy+(y+1)*sc;
  let spans=$$('.cFoot',rig);
  if(spans.length!==f.feet.length){
    spans.forEach(s=>s.parentNode.removeChild(s));
    const fig=$('.cFig',rig);
    spans=f.feet.map(()=>{const s=document.createElement('span');s.className='cFoot';rig.insertBefore(s,fig);return s});
  }
  f.feet.forEach((ft,k)=>{
    const s=spans[k].style;
    s.left=px(X((ft.x0+ft.x1+1)/2));s.top=px(Y(ft.y));
    s.setProperty('--fw',px((ft.x1-ft.x0+1)*sc));
  });
  const back=f.feet.reduce((a,c)=>c.y<a.y?c:a);                // pé mais ao fundo (mais alto na tela)
  const x0=Math.min(...f.feet.map(t=>t.x0)),x1=Math.max(...f.feet.map(t=>t.x1));
  b._gx=X((x0+x1+1)/2);
  rig.style.setProperty('--gx',px(b._gx));
  rig.style.setProperty('--gy',px(Y(f.bot)));
  rig.style.setProperty('--gw',px((x1-x0+1)*sc));
  rig.style.setProperty('--gxb',px(X((back.x0+back.x1+1)/2)));
  rig.style.setProperty('--gyb',px(Y(back.y)));
  rig.style.setProperty('--gdy',px(H*.975-Y(f.bot)));          // alinha o pé da frente na linha do chão
  // feixe: centrado na parte opaca da foto e largo o bastante para que o cone
  // (topo = 15% da base, começa 250px acima) contenha cada linha do corpo
  if(f.rows&&f.rows.length){
    const bx=X((f.bx0+f.bx1+1)/2),gy=Y(f.bot),hb=gy+250,pad=16;
    let bw=(f.bx1-f.bx0+1)*sc+36;
    for(const [y,a,c] of f.rows){
      const t=Math.max(0,Math.min(1,(Y(y)+250)/hb));
      const half=Math.max(bx-X(a),X(c+1)-bx)+pad;
      bw=Math.max(bw,2*half/(.15+.85*t));
    }
    rig.style.setProperty('--bx',px(bx));
    rig.style.setProperty('--bw',px(bw));
  }
  rig.classList.add('isGrounded');
}
function measureCreditFigs(){
  const box=$('#creditsBox');
  creditFx.figs=$$('.creditBtn',box).map(b=>{
    applyCreditFeet(b);
    return {rig:$('.cRig',b),cx:box.offsetLeft+b.offsetLeft+(b._gx??b.offsetWidth/2),top:box.offsetTop+b.offsetTop};
  });
}
function creditsFrame(t){
  creditFx.raf=0;
  const sec=$('#credits');
  if(!sec.classList.contains('active')){stopCredits();return}
  const stable=document.body.classList.contains('creditsStable');
  const mobile=document.body.classList.contains('creditsFit');
  const elapsed=t-creditFx.lastPaint;
  if(mobile&&!stable&&elapsed<30){creditFx.raf=requestAnimationFrame(creditsFrame);return}
  creditFx.lastPaint=t;
  const step=mobile?Math.min(3,elapsed/16.667):1;
  const reduce=creditsReducedMotion(),L=creditFx.light;
  if(stable){L.x=L.tx=683;L.y=L.ty=65}
  else if(!reduce&&performance.now()-creditFx.lastPointer>12000){
    L.tx=683+Math.sin(t/5200)*560;
    L.ty=34+(Math.sin(t/3700)+1)*36;
  }
  const k=reduce?1:1-Math.pow(.93,step);
  L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;
  for(const layer of $$('.cFloorGlow,.cLantern',sec)){
    layer.style.setProperty('--lx',L.x.toFixed(1)+'px');
    layer.style.setProperty('--ly',L.y.toFixed(1)+'px');
  }
  if(!creditFx.figs.length||++creditFx.figTick%90===0)measureCreditFigs();
  for(const f of creditFx.figs){
    if(!f.rig)continue;
    const dx=f.cx-L.x,ly=Math.min(Math.max(L.y,-80),640);
    const ang=Math.max(-62,Math.min(62,Math.atan2(dx,Math.max(90,640-ly))*57.3));
    const len=Math.max(.2,Math.min(.55,.24+(ly+80)/720*.4));
    const dist=Math.hypot(dx,(f.top+120)-L.y);
    const s=f.rig.style;
    s.setProperty('--sk',ang.toFixed(1)+'deg');
    s.setProperty('--sl',len.toFixed(3));
    s.setProperty('--so',Math.max(.45,.72-Math.abs(dx)/3200).toFixed(3));
    s.setProperty('--lit',(.84+.3*Math.max(0,1-dist/720)).toFixed(3));
    s.setProperty('--rx',Math.max(-7,Math.min(7,-dx/55)).toFixed(1)+'px');
  }
  if(stable){
    // Hold a single ambient frame so the installed app need not repaint the credits continuously.
    if(creditFx.staticDustMode!==reduce){
      creditFx.staticDustMode=reduce;
      if(reduce)creditFx.ctx?.clearRect(0,0,1366,705);else drawCreditDust(1200,false);
    }
    return;
  }
  creditFx.staticDustMode=null;
  drawCreditDust(t,!reduce,step);
  wakeCreditsFrame();
}
function wakeCreditsFrame(){
  if(creditFx.running&&!creditFx.raf)creditFx.raf=requestAnimationFrame(creditsFrame);
}
function stopCredits(){
  cancelAnimationFrame(creditFx.raf);
  clearTimeout(creditFx.touchTimer);
  creditFx.touchTimer=0;creditFx.running=false;creditFx.raf=0;
  $('#credits').classList.remove('cPlay');
  setCreditFocus(null);
  closeCredit(true);
}
function setCreditFocus(btn){
  const sec=$('#credits');
  $$('.creditBtn',sec).forEach(b=>b.classList.toggle('isFocus',b===btn));
  sec.classList.toggle('cFocus',!!btn);
}
function renderCredits(){
  const sec=ensureCreditsScene(),box=$('#creditsBox');
  box.innerHTML=CREDIT_NAMES.map((n,i)=>{
    const c=CREDITS[i]||{},src=A[n+'.png']||A[n+'B.png']||'';
    return `<button class="creditBtn" id="creditBtn_${i}" data-i="${i}" aria-label="${esc((c.nome||n)+' — '+(c.funcao||''))}" style="position:absolute;left:${i*217}px;top:0;width:197px;height:400px"><span class="cRig" style="--i:${i}"><span class="cSpot"></span><span class="cPool"></span><span class="cBeam"><svg class="cBeamSvg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cbv${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e2" stop-opacity=".75"/><stop offset=".1" stop-color="#fff2da" stop-opacity=".6"/><stop offset=".24" stop-color="#ffecc8" stop-opacity=".42"/><stop offset=".4" stop-color="#ffe6bc" stop-opacity=".29"/><stop offset=".56" stop-color="#ffe2b4" stop-opacity=".23"/><stop offset=".7" stop-color="#ffdeac" stop-opacity=".23"/><stop offset=".83" stop-color="#ffe2b2" stop-opacity=".29"/><stop offset=".93" stop-color="#ffeac4" stop-opacity=".39"/><stop offset="1" stop-color="#fff0d2" stop-opacity=".48"/></linearGradient><linearGradient id="cbe${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".9"/><stop offset=".18" stop-color="#fff0d6" stop-opacity=".62"/><stop offset=".38" stop-color="#ffe6bc" stop-opacity=".36"/><stop offset=".55" stop-color="#ffe2b0" stop-opacity=".27"/><stop offset=".75" stop-color="#ffe6bc" stop-opacity=".38"/><stop offset=".9" stop-color="#ffeccb" stop-opacity=".56"/><stop offset="1" stop-color="#fff0d2" stop-opacity=".7"/></linearGradient><filter id="cbb${i}" x="-30%" y="0" width="160%" height="100%"><feGaussianBlur stdDeviation="3.2 0"/></filter></defs><polygon points="42.5,0 57.5,0 100,100 0,100" fill="url(#cbv${i})" opacity=".55"/><g filter="url(#cbb${i})"><polygon points="45.5,0 54.5,0 80,100 20,100" fill="url(#cbv${i})" opacity=".5"/><polygon points="48,0 52,0 63,100 37,100" fill="url(#cbv${i})" opacity=".55"/></g><line x1="42.5" y1="0" x2="0" y2="100" stroke="url(#cbe${i})" stroke-width="1.4" vector-effect="non-scaling-stroke"/><line x1="57.5" y1="0" x2="100" y2="100" stroke="url(#cbe${i})" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg><span class="cBeamDust"></span></span><span class="cFig"><img src="${src}" data-n="${n}" alt="" draggable="false"></span><span class="cShadow"><img src="${src}" alt="" draggable="false"></span><span class="cPlate"><b>${esc(creditShortName(c.nome)||n)}</b><em>${esc(c.funcao||'')}</em></span></span></button>`;
  }).join('');
  $$('.creditBtn',box).forEach(b=>{
    // destaque no hover só com luz/foco — sem trocar para o PNG com contorno branco
    const on=()=>setCreditFocus(b);
    const off=()=>{if(b.classList.contains('isFocus'))setCreditFocus(null)};
    b.onpointerenter=e=>{if(e.pointerType==='mouse')on()};
    b.onpointerleave=e=>{if(e.pointerType==='mouse')off()};
    b.onfocus=()=>{if(b.matches(':focus-visible'))on()};
    b.onblur=off;
    b.onclick=e=>{
      clearTimeout(creditFx.touchTimer);
      const touch=e.pointerType==='touch'||e.pointerType==='pen'||
        (!e.pointerType&&e.detail>0&&matchMedia('(pointer: coarse)').matches);
      if(!touch){openCredit(+b.dataset.i,0);return}
      // Touch has no hover: show the original beam before opening the dossier.
      on();
      creditFx.touchTimer=setTimeout(()=>{
        if(current==='credits'&&b.isConnected)openCredit(+b.dataset.i,0);
      },creditsReducedMotion()?0:440);
    };
    creditFeetOf(CREDIT_NAMES[+b.dataset.i]).then(f=>{if(!f||!b.isConnected)return;b._feet=f;applyCreditFeet(b);creditFx.figs=[];wakeCreditsFrame()});
  });
  $('#creditsBack').onclick=()=>show('intro');
  creditFx.figs=[];
  if(!creditFx.running){
    // nova entrada na tela: toca a abertura e liga o loop de luz/partículas
    setCreditFocus(null);
    sec.classList.remove('cPlay');
    if(!document.body.classList.contains('creditsStable')&&!creditsReducedMotion()){void sec.offsetWidth;sec.classList.add('cPlay')}
    creditFx.light.x=creditFx.light.tx=683;creditFx.light.y=creditFx.light.ty=-60;
    creditFx.lastPointer=-1e9;creditFx.lastPaint=-Infinity;creditFx.staticDustMode=null;
    creditFx.running=true;
    wakeCreditsFrame();
  }
}
function creditDossier(){
  let d=$('#creditDossier');
  if(d)return d;
  d=document.createElement('div');
  d.id='creditDossier';d.className='cDossier';d.hidden=true;
  d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','cDosName');
  d.addEventListener('click',e=>{if(e.target===d||e.target.classList.contains('cDosBackdrop'))closeCredit()});
  $('#credits').appendChild(d);
  return d;
}
function openCredit(i,dir=0){
  const n=CREDITS.length;if(!n)return;
  i=((i%n)+n)%n;
  const c=CREDITS[i],d=creditDossier();
  const src=A[CREDIT_NAMES[i]+'.png']||A[c.imagem_popup]||'';
  const parts=String(c.descricao||'').replace(/\s+/g,' ').trim().replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/g,'$1\u0000').split('\u0000').filter(Boolean);
  const pad=v=>String(v).padStart(2,'0');
  d.innerHTML=`<div class="cDosBackdrop"></div><article class="cDosCard" style="--dir:${dir}"><div class="cDosVisual" aria-hidden="true"><div class="cDosHalo"></div><div class="cDosRing"></div><img src="${src}" alt="" draggable="false"></div><div class="cDosBody"><div class="cDosTop"><span class="cDosEyebrow">Ficha de personagem</span><span class="cDosCount"><b>${pad(i+1)}</b> / ${pad(n)}</span></div><h2 id="cDosName" class="cDosName">${esc(c.nome)}</h2><div class="cDosRole">${esc(c.funcao)}</div><div class="cDosRule"></div><div class="cDosText scroll">${parts.map((s,k)=>`<p style="--k:${k}">${esc(s)}</p>`).join('')}</div><div class="cDosNav"><button type="button" class="cDosBtn" data-go="-1" aria-label="Pessoa anterior">‹</button><button type="button" class="cDosBtn cDosClose" data-close>Fechar</button><button type="button" class="cDosBtn" data-go="1" aria-label="Próxima pessoa">›</button></div></div></article>`;
  const wasOpen=creditFx.open>=0;
  creditFx.open=i;
  d.hidden=false;d.classList.remove('closing');
  if(!wasOpen)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(creditFx.open>=0&&current==='credits')d.classList.add('open')}));
  $$('[data-go]',d).forEach(b=>b.onclick=()=>openCredit(i+(+b.dataset.go),+b.dataset.go));
  const close=$('[data-close]',d);
  close.onclick=()=>closeCredit();
  try{close.focus({preventScroll:true})}catch(e){}
}
function closeCredit(instant,refocus){
  const d=$('#creditDossier');
  const last=creditFx.open;
  creditFx.open=-1;
  if(document.body.classList.contains('creditsFit'))setCreditFocus(null);
  if(!d||d.hidden)return;
  const finish=()=>{if(creditFx.open<0){d.hidden=true;d.innerHTML='';d.classList.remove('closing')}};
  d.classList.remove('open');
  if(instant===true){finish();return}
  d.classList.add('closing');
  setTimeout(finish,380);
  const b=refocus&&$('#creditBtn_'+last);
  if(b)try{b.focus({preventScroll:true})}catch(e){}
}


function initLayoutEditorV3(){
  const STORE='qc1_layout_overrides_editmode_v34_user_layout_v32';
  const OLD_STORE='__none__';
  const DEFAULT_APPLIED_LAYOUT={"intro:btn_config":{"left":1047.2,"top":27.4,"width":74.6,"height":73.6},"intro:btn_instrucoes":{"left":306.8,"top":606.6,"width":235.8,"height":56.9},"intro:btn_comecar":{"left":565.6,"top":524.9,"width":220,"height":60},"intro:btn_creditos":{"left":835.3,"top":603.2,"width":201.4,"height":57.9},"home:spinner_game_mode":{"left":873.9,"top":210,"width":180,"height":80},"home:spinner_equipes":{"left":874.9,"top":3.9,"width":180,"height":80},"home:spinner_tempo":{"left":873.9,"top":107.9,"width":180,"height":80},"home:spinner_predefinicao":{"left":34.6,"top":553.5,"width":250,"height":60},"home:btn_iniciar":{"left":765.8,"top":340.6,"width":216.2,"height":68.9},"home:btn_volume":{"left":1200,"top":15,"width":90,"height":90},"home:btn_adicionar":{"left":338.9,"top":336.8,"width":237.5,"height":68},"home:btn_listar":{"left":763.9,"top":427.3,"width":215.3,"height":68},"home:btn_voltar":{"left":22.8,"top":48.6,"width":122.1,"height":86.8},"home:btn_predefinicoes":{"left":334,"top":427.3,"width":238.4,"height":66.1},"home:btn_historico":{"left":1071.2,"top":548.6,"width":189.3,"height":57.4},"game:spinBtn":{"left":0,"top":-30,"width":133.6,"height":126.8},"game:gameBack":{"left":64.6,"top":27,"width":100.9,"height":94.5},"game:spinBtn2":{"left":0,"top":-30,"width":110.6,"height":102.9},"addedit:editMode":{"left":0.9,"top":-0.9,"width":500,"height":40},"addedit:editArea":{"left":0,"top":0,"width":500,"height":40},"addedit:addArea":{"left":1164.1,"top":114.8,"width":180,"height":48},"addedit:editDiff":{"left":0,"top":0,"width":500,"height":40},"addedit:item_4":{"left":0,"top":0,"width":180,"height":48},"addedit:saveQ":{"left":428.2,"top":680,"width":457,"height":48},"addedit:cancelQ":{"left":893.1,"top":680.8,"width":457,"height":48},"list:listMode":{"left":794,"top":54,"width":180,"height":80},"list:btn_voltar_listar":{"left":40,"top":54,"width":126,"height":85.8},"list:listDiff":{"left":762,"top":215,"width":180,"height":80},"list:listArea":{"left":366,"top":218,"width":180,"height":80},"list:item_4":{"left":0,"top":0,"width":120,"height":40},"list:item_5":{"left":0,"top":0,"width":120,"height":40},"list:item_6":{"left":0,"top":0,"width":120,"height":40},"list:item_7":{"left":0,"top":0,"width":120,"height":40},"list:item_8":{"left":0,"top":0,"width":120,"height":40},"list:item_9":{"left":0,"top":0,"width":120,"height":40},"list:item_10":{"left":0,"top":0,"width":120,"height":40},"list:item_11":{"left":0,"top":0,"width":120,"height":40},"list:item_12":{"left":0,"top":0,"width":120,"height":40},"list:item_13":{"left":0,"top":0,"width":120,"height":40},"list:item_14":{"left":0,"top":0,"width":120,"height":40},"list:item_15":{"left":0,"top":0,"width":120,"height":40},"list:item_16":{"left":0,"top":0,"width":120,"height":40},"list:item_17":{"left":0,"top":0,"width":120,"height":40},"list:item_18":{"left":0,"top":0,"width":120,"height":40},"list:item_19":{"left":0,"top":0,"width":120,"height":40},"list:item_20":{"left":0,"top":0,"width":120,"height":40},"list:item_21":{"left":0,"top":0,"width":120,"height":40},"list:item_22":{"left":0,"top":0,"width":120,"height":40},"list:item_23":{"left":0,"top":0,"width":120,"height":40},"list:item_24":{"left":0,"top":0,"width":120,"height":40},"list:item_25":{"left":0,"top":0,"width":120,"height":40},"list:item_26":{"left":0,"top":0,"width":120,"height":40},"list:item_27":{"left":0,"top":0,"width":120,"height":40},"list:item_28":{"left":0,"top":0,"width":120,"height":40},"list:item_29":{"left":0,"top":0,"width":120,"height":40},"list:item_30":{"left":0,"top":0,"width":120,"height":40},"list:item_31":{"left":0,"top":0,"width":120,"height":40},"list:item_32":{"left":0,"top":0,"width":120,"height":40},"list:item_33":{"left":0,"top":0,"width":120,"height":40},"list:item_34":{"left":0,"top":0,"width":120,"height":40},"list:item_35":{"left":0,"top":0,"width":120,"height":40},"list:item_36":{"left":0,"top":0,"width":120,"height":40},"list:item_37":{"left":0,"top":0,"width":120,"height":40},"list:item_38":{"left":0,"top":0,"width":120,"height":40},"list:item_39":{"left":0,"top":0,"width":120,"height":40},"list:item_40":{"left":0,"top":0,"width":120,"height":40},"list:item_41":{"left":0,"top":0,"width":120,"height":40},"list:item_42":{"left":0,"top":0,"width":120,"height":40},"list:item_43":{"left":0,"top":0,"width":120,"height":40},"list:item_44":{"left":0,"top":0,"width":120,"height":40},"list:item_45":{"left":0,"top":0,"width":120,"height":40},"list:item_46":{"left":0,"top":0,"width":120,"height":40},"list:item_47":{"left":0,"top":0,"width":120,"height":40},"list:item_48":{"left":0,"top":0,"width":120,"height":40},"list:item_49":{"left":0,"top":0,"width":120,"height":40},"list:item_50":{"left":0,"top":0,"width":120,"height":40},"list:item_51":{"left":0,"top":0,"width":120,"height":40},"list:item_52":{"left":0,"top":0,"width":120,"height":40},"list:item_53":{"left":0,"top":0,"width":120,"height":40},"list:item_54":{"left":0,"top":0,"width":120,"height":40},"list:item_55":{"left":0,"top":0,"width":120,"height":40},"list:item_56":{"left":0,"top":0,"width":120,"height":40},"list:item_57":{"left":0,"top":0,"width":120,"height":40},"list:item_58":{"left":0,"top":0,"width":120,"height":40},"list:item_59":{"left":0,"top":0,"width":120,"height":40},"list:item_60":{"left":0,"top":0,"width":120,"height":40},"list:item_61":{"left":0,"top":0,"width":120,"height":40},"list:item_62":{"left":0,"top":0,"width":120,"height":40},"list:item_63":{"left":0,"top":0,"width":120,"height":40},"predef:preSel":{"left":216.5,"top":141,"width":250,"height":60},"predef:preMode":{"left":583,"top":141,"width":200,"height":60},"predef:preDiff":{"left":1129.4,"top":141,"width":200,"height":60},"predef:preBack":{"left":39.9,"top":40.9,"width":87,"height":83.1},"predef:preArea":{"left":856.2,"top":141,"width":200,"height":60},"history:histBack":{"left":0,"top":0,"width":120,"height":48},"history:item_1":{"left":0,"top":0,"width":100,"height":40},"credits:creditBtn_0":{"left":0,"top":0,"width":197,"height":400},"credits:creditBtn_1":{"left":217,"top":0,"width":197,"height":400},"credits:creditBtn_2":{"left":434,"top":0,"width":197,"height":400},"credits:creditBtn_3":{"left":653,"top":0,"width":197,"height":400},"credits:creditsBack":{"left":27,"top":35,"width":60,"height":60},"popup:intro:openModePopup:introMode":{"left":28,"top":8,"width":594,"height":50},"popup:intro:openModePopup:introEq":{"left":28,"top":83,"width":594,"height":50},"popup:intro:openModePopup:introTime":{"left":28,"top":158,"width":594,"height":50},"popup:intro:openModePopup:introConfirm":{"left":88,"top":254,"width":200,"height":60},"popup:intro:openModePopup:introCancel":{"left":316,"top":254,"width":200,"height":60},"popup:home:startFilterPopup:filterStart":{"left":80,"top":455,"width":190,"height":44},"popup:home:startFilterPopup:filterCancel":{"left":280,"top":455,"width":200,"height":44},"popup:home:volume:playM":{"left":20,"top":178,"width":360,"height":48},"popup:home:volume:ok":{"left":20,"top":240,"width":360,"height":48},"addedit:addBack":{"left":47,"top":48.9,"width":122,"height":86},"history:item_2":{"left":0,"top":0,"width":100,"height":40},"history:item_3":{"left":0,"top":0,"width":100,"height":40},"popup:intro:introMode":{"left":-2.9,"top":65.9,"width":594,"height":50},"popup:intro:introConfirm":{"left":-302.8,"top":57.9,"width":200,"height":48},"popup:intro:introCancel":{"left":166.8,"top":60.8,"width":200,"height":48},"popup:intro:introTime":{"left":0,"top":229.4,"width":594,"height":50},"popup:intro:introEq":{"left":-3.8,"top":146.7,"width":594,"height":50},"popup:home:filterStart":{"left":345.7,"top":436.5,"width":190,"height":44},"popup:home:filterCancel":{"left":577.3,"top":436.5,"width":200,"height":44},"game:wheelWrap":{"left":443.7,"top":143.2,"width":482.4,"height":475.6},"history:item_4":{"left":0,"top":0,"width":100,"height":40},"popup:home:filterTitle":{"left":-10.6,"top":48.6,"width":1093,"height":34},"popup:home:filterAreaLabel":{"left":239.4,"top":78.2,"width":260,"height":30},"popup:home:areaChecks":{"left":67.8,"top":112.1,"width":503.9,"height":279.4},"popup:home:filterDiffLabel":{"left":703.5,"top":81.1,"width":260,"height":30},"popup:home:diffChecks":{"left":582,"top":113.1,"width":420,"height":318},"history:item_5":{"left":0,"top":0,"width":100,"height":40},"history:item_6":{"left":0,"top":0,"width":100,"height":40},"history:item_7":{"left":0,"top":0,"width":100,"height":40},"predef:predefSaveBtn":{"left":558,"top":630.9,"width":250,"height":60}};
  let editMode=false, selected=null, drag=null, scheduled=false, drawing=false;
  let layout={...DEFAULT_APPLIED_LAYOUT,...(load(STORE,null)||{})};
  const stage=$('#stage');

  let toolbar=$('#editToolbar');
  if(toolbar) toolbar.remove();
  toolbar=document.createElement('div');
  toolbar.id='editToolbar';
  toolbar.className='editToolbar';
  toolbar.innerHTML=`<button id="editToggle">EDIT</button><button id="editExportAll">Exportar tudo</button><button id="editImportBtn">Importar</button><button id="editResetScreen">Reset tela</button><span class="editName" id="editName">nada selecionado</span><label class="editHint" for="editX">x</label><input id="editX" aria-label="Posição X" type="number" step="1"><label class="editHint" for="editY">y</label><input id="editY" aria-label="Posição Y" type="number" step="1"><label class="editHint" for="editW">w</label><input id="editW" aria-label="Largura" type="number" step="1"><label class="editHint" for="editH">h</label><input id="editH" aria-label="Altura" type="number" step="1"><button id="editUp">↑</button><button id="editDown">↓</button><button id="editLeft">←</button><button id="editRight">→</button><input id="editImport" aria-label="Importar layout JSON" type="file" accept="application/json" style="display:none">`;
  stage.appendChild(toolbar);
  toolbar.style.display='none';
  let editorUnlocked=false;
  let editorSequence='';
  const editorPassword='editormode';
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const tag=(document.activeElement&&document.activeElement.tagName||'').toLowerCase();
    if(['input','textarea','select'].includes(tag))return;
    const k=(e.key||'').toLowerCase();
    if(k.length!==1)return;
    editorSequence=(editorSequence+k).slice(-editorPassword.length);
    if(editorSequence===editorPassword){
      editorUnlocked=!editorUnlocked;
      stage.classList.toggle('editorUnlocked',editorUnlocked);
      toolbar.style.display=editorUnlocked?'flex':'none';
      if(!editorUnlocked&&editMode)setMode(false);
      toast(editorUnlocked?'Editor liberado.':'Editor escondido.');
      editorSequence='';
    }
  });


  let layer=$('#editLayer');
  if(layer) layer.remove();
  layer=document.createElement('div');
  layer.id='editLayer';
  layer.className='editLayer';
  stage.appendChild(layer);

  const editableSel='button.kbtn,.kselect,button.stdBtn,button.nativeBtn,button.creditBtn,#wheelWrap,.editableLayout';
  const popupDefaults={
    'popup:intro:openModePopup':{
      introMode:{left:28,top:8,width:594,height:50,type:'select'},
      introEq:{left:28,top:83,width:594,height:50,type:'select'},
      introTime:{left:28,top:158,width:594,height:50,type:'select'},
      introConfirm:{left:88,top:254,width:200,height:60,type:'button'},
      introCancel:{left:316,top:254,width:200,height:60,type:'button'}
    },
    'popup:home:startFilterPopup':{
      filterStart:{left:80,top:455,width:190,height:44,type:'button'},
      filterCancel:{left:280,top:455,width:200,height:44,type:'button'}
    },
    'popup:home:volume':{
      playM:{left:20,top:178,width:360,height:48,type:'button'},
      ok:{left:20,top:240,width:360,height:48,type:'button'}
    }
  };

  function scale(){return stage.getBoundingClientRect().width/1366||1}
  function round(v){return Math.round((parseFloat(v)||0)*10)/10}
  function blank(v){return v===undefined||v===null||v===''||Number.isNaN(v)}
  function screenOf(el){
    if(el.closest('#popupHost')) return 'popup:'+current;
    const sec=el.closest('.screen');
    return sec?sec.id:current;
  }
  function key(el){
    if(!el||el.closest('#editToolbar')||el.closest('#editLayer'))return null;
    const s=screenOf(el);
    if(el.id) return s+':'+el.id;
    if(el.classList.contains('creditBtn')) return s+':creditBtn_'+(el.dataset.i||Array.from(el.parentElement.children).indexOf(el));
    return null;
  }
  function altKey(el){return el&&el.id?current+':'+el.id:null}
  function isVisibleTarget(el){
    if(!el||el.closest('#editToolbar')||el.closest('#editLayer'))return false;
    if(el.closest('#addEditContent .addEditForm'))return false;
    const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden')return false;
    const r=el.getBoundingClientRect();
    return r.width>2&&r.height>2;
  }
  function targetsVisible(){
    return $$(editableSel,stage).filter(el=>key(el)&&isVisibleTarget(el));
  }
  function parentBox(el){
    return el.offsetParent||el.parentElement||stage;
  }
  function localRect(el){
    const s=scale(),op=parentBox(el),r=el.getBoundingClientRect(),pr=op.getBoundingClientRect();
    return {left:(r.left-pr.left)/s,top:(r.top-pr.top)/s,width:r.width/s,height:r.height/s};
  }
  function stageRect(el){
    const s=scale(),r=el.getBoundingClientRect(),sr=stage.getBoundingClientRect();
    return {left:(r.left-sr.left)/s,top:(r.top-sr.top)/s,width:r.width/s,height:r.height/s};
  }
  function inlineRect(el){
    let w=parseFloat(el.style.width)||el.offsetWidth||100;
    let h=parseFloat(el.style.height)||el.offsetHeight||40;
    let l=parseFloat(el.style.left);
    let t=parseFloat(el.style.top);
    let r=parseFloat(el.style.right);
    let b=parseFloat(el.style.bottom);
    const p=parentBox(el);
    const ph=parseFloat(p.style.height)||p.clientHeight||705;
    const pw=parseFloat(p.style.width)||p.clientWidth||1366;
    if(blank(l)&&!blank(r))l=pw-r-w;
    if(blank(t)&&!blank(b))t=ph-b-h;
    if(blank(l))l=0;
    if(blank(t))t=0;
    return {left:round(l),top:round(t),width:round(w),height:round(h)};
  }
  function normalize(el){
    if(!el||el.closest('#editToolbar')||el.closest('#editLayer'))return;
    const r=localRect(el);
    el.style.position='absolute';
    const imp=(el.id==='wheelWrap'||el.classList.contains('filterBtn')||el.classList.contains('editableLayout'))?'important':'';
    el.style.setProperty('left',round(r.left)+'px',imp);
    el.style.setProperty('top',round(r.top)+'px',imp);
    el.style.setProperty('right','auto',imp);
    el.style.setProperty('bottom','auto',imp);
    el.style.setProperty('width',round(r.width)+'px',imp);
    el.style.setProperty('height',round(r.height)+'px',imp);
    if(el.classList.contains('stdBtn'))el.style.lineHeight=round(r.height)+'px';
    if(el.id==='wheelWrap')updateWheelLinkedControls();
  }
  function applyOne(el){
    const k=key(el),ak=altKey(el);
    let o=(k&&layout[k])||(ak&&layout[ak]);
    if(!o)return;
    el.style.position='absolute';
    const imp=(el.id==='wheelWrap'||el.classList.contains('filterBtn')||el.classList.contains('editableLayout'))?'important':'';
    el.style.setProperty('left',o.left+'px',imp);
    el.style.setProperty('top',o.top+'px',imp);
    el.style.setProperty('right','auto',imp);
    el.style.setProperty('bottom','auto',imp);
    el.style.setProperty('width',o.width+'px',imp);
    el.style.setProperty('height',o.height+'px',imp);
    if(el.classList.contains('stdBtn'))el.style.lineHeight=o.height+'px';
    if(el.id==='wheelWrap')updateWheelLinkedControls();
  }
  function saveOne(el){
    const k=key(el); if(!k)return;
    const r=inlineRect(el);
    layout[k]={left:r.left,top:r.top,width:r.width,height:r.height};
    if(el.id==='wheelWrap')updateWheelLinkedControls();
    save(STORE,layout);
    updatePanel(el);
  }
  function updatePanel(el){
    if(!el){
      $('#editName').textContent='nada selecionado';
      ['editX','editY','editW','editH'].forEach(id=>$('#'+id).value='');
      return;
    }
    const r=inlineRect(el);
    $('#editName').textContent=key(el)||'sem chave';
    $('#editX').value=r.left; $('#editY').value=r.top; $('#editW').value=r.width; $('#editH').value=r.height;
  }
  function setTargetRect(el,r){
    el.style.position='absolute';
    const imp=(el.id==='wheelWrap'||el.classList.contains('filterBtn')||el.classList.contains('editableLayout'))?'important':'';
    el.style.setProperty('left',round(r.left)+'px',imp);
    el.style.setProperty('top',round(r.top)+'px',imp);
    el.style.setProperty('right','auto',imp);
    el.style.setProperty('bottom','auto',imp);
    el.style.setProperty('width',Math.max(8,round(r.width))+'px',imp);
    el.style.setProperty('height',Math.max(8,round(r.height))+'px',imp);
    if(el.classList.contains('stdBtn'))el.style.lineHeight=el.style.height;
    if(el.id==='wheelWrap')updateWheelLinkedControls();
  }
  function boxByKey(k){return $(`.editBox[data-key="${CSS.escape(k)}"]`,layer)}
  function updateWheelLinkedControls(){
    const ww=$('#wheelWrap');
    if(!ww)return;
    const r=inlineRect(ww);
    // Keep the real spin button centered inside the wheel while the wheel is moved/resized.
    const spin=$('#spinBtn');
    if(spin){
      const sw=parseFloat(spin.style.width)||100, sh=parseFloat(spin.style.height)||100;
      spin.style.left=round((r.width-sw)/2)+'px';
      spin.style.top=round((r.height-sh)/2)+'px';
      if(layout['game:spinBtn']){
        layout['game:spinBtn'].left=round((r.width-sw)/2);
        layout['game:spinBtn'].top=round((r.height-sh)/2);
      }
    }
    // Keep the intro-overlay spin button aligned to the same visual center on the stage.
    const spin2=$('#spinBtn2');
    if(spin2){
      const sw2=parseFloat(spin2.style.width)||100, sh2=parseFloat(spin2.style.height)||100;
      spin2.style.left=round(r.left+(r.width-sw2)/2)+'px';
      spin2.style.top=round(r.top+(r.height-sh2)/2)+'px';
      if(layout['game:spinBtn2']){
        layout['game:spinBtn2'].left=round(r.left+(r.width-sw2)/2);
        layout['game:spinBtn2'].top=round(r.top+(r.height-sh2)/2);
      }
    }
  }
  function applyVisibleLayout(){
    targetsVisible().forEach(el=>applyOne(el));
    updateWheelLinkedControls();
  }
  function drawBoxes(){
    if(drawing||drag)return;
    drawing=true;
    applyVisibleLayout();
    layer.classList.toggle('on',editMode);
    layer.innerHTML='';
    if(editMode){
      targetsVisible().forEach(el=>{
        const r=stageRect(el),k=key(el);
        const box=document.createElement('div');
        box.className='editBox'+(selected&&key(selected)===k?' selected':'');
        box.dataset.key=k;
        box.style.left=round(r.left)+'px';
        box.style.top=round(r.top)+'px';
        box.style.width=Math.max(8,round(r.width))+'px';
        box.style.height=Math.max(8,round(r.height))+'px';
        box.innerHTML=`<div class="editBoxLabel">${k}${k==='game:wheelWrap'?' · RODA':''}</div><div class="editResizeHandle" title="Arraste para redimensionar"></div>`;
        box._target=el;
        layer.appendChild(box);
      });
    }
    drawing=false;
  }
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{scheduled=false;drawBoxes()});
  }
  function select(el){
    selected=el;
    updatePanel(el);
    drawBoxes();
  }
  function applyPanel(){
    if(!selected)return;
    normalize(selected);
    setTargetRect(selected,{
      left:parseFloat($('#editX').value)||0,
      top:parseFloat($('#editY').value)||0,
      width:parseFloat($('#editW').value)||8,
      height:parseFloat($('#editH').value)||8
    });
    saveOne(selected);
    drawBoxes();
  }
  function nudge(dx,dy){
    if(!selected)return;
    normalize(selected);
    const r=inlineRect(selected);
    setTargetRect(selected,{...r,left:r.left+dx,top:r.top+dy});
    saveOne(selected);
    drawBoxes();
  }
  ['editX','editY','editW','editH'].forEach(id=>$('#'+id).addEventListener('change',applyPanel));
  $('#editUp').onclick=()=>nudge(0,-1);
  $('#editDown').onclick=()=>nudge(0,1);
  $('#editLeft').onclick=()=>nudge(-1,0);
  $('#editRight').onclick=()=>nudge(1,0);

  function setMode(on){
    editMode=on;
    stage.classList.toggle('editOn',on);
    layer.classList.toggle('on',on);
    $('#editToggle').classList.toggle('active',on);
    $('#editToggle').textContent=on?'EDIT ON':'EDIT';
    if(!on){selected=null;drag=null;updatePanel(null)}
    drawBoxes();
    toast(on?'Modo edit ligado: arraste a caixa azul; puxe a alça amarela para redimensionar.':'Modo edit desligado.');
  }
  $('#editToggle').onclick=()=>{if(!stage.classList.contains('editorUnlocked'))return;setMode(!editMode)};

  function startDrag(e){
    if(!editMode)return;
    const box=e.target.closest('.editBox');
    if(!box)return;
    const el=box._target||targetsVisible().find(t=>key(t)===box.dataset.key);
    if(!el)return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    normalize(el);
    selected=el;
    updatePanel(el);
    $$('.editBox',layer).forEach(b=>b.classList.toggle('selected',b===box));
    const tr=inlineRect(el);
    const br={left:parseFloat(box.style.left)||0,top:parseFloat(box.style.top)||0,width:parseFloat(box.style.width)||0,height:parseFloat(box.style.height)||0};
    drag={
      el,box,
      resize:!!e.target.closest('.editResizeHandle'),
      sx:e.clientX,sy:e.clientY,
      left:tr.left,top:tr.top,width:tr.width,height:tr.height,
      boxLeft:br.left,boxTop:br.top,boxWidth:br.width,boxHeight:br.height,
      pointerId:e.pointerId
    };
    try{box.setPointerCapture(e.pointerId)}catch(err){}
  }
  function moveDrag(e){
    if(!drag)return;
    e.preventDefault(); e.stopPropagation();
    const dx=(e.clientX-drag.sx)/scale(),dy=(e.clientY-drag.sy)/scale();
    if(drag.resize){
      const nw=Math.max(12,drag.width+dx),nh=Math.max(12,drag.height+dy);
      setTargetRect(drag.el,{left:drag.left,top:drag.top,width:nw,height:nh});
      drag.box.style.width=round(Math.max(12,drag.boxWidth+dx))+'px';
      drag.box.style.height=round(Math.max(12,drag.boxHeight+dy))+'px';
    }else{
      setTargetRect(drag.el,{left:drag.left+dx,top:drag.top+dy,width:drag.width,height:drag.height});
      drag.box.style.left=round(drag.boxLeft+dx)+'px';
      drag.box.style.top=round(drag.boxTop+dy)+'px';
    }
    updatePanel(drag.el);
  }
  function endDrag(e){
    if(!drag)return;
    e&&e.preventDefault&&e.preventDefault();
    saveOne(drag.el);
    drag=null;
    drawBoxes();
  }
  layer.addEventListener('pointerdown',startDrag,true);
  document.addEventListener('pointermove',moveDrag,true);
  document.addEventListener('pointerup',endDrag,true);
  document.addEventListener('pointercancel',endDrag,true);

  document.addEventListener('keydown',e=>{
    if(!editMode||!selected||['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
    let step=e.shiftKey?10:1;
    if(e.key==='ArrowUp'){e.preventDefault();nudge(0,-step)}
    if(e.key==='ArrowDown'){e.preventDefault();nudge(0,step)}
    if(e.key==='ArrowLeft'){e.preventDefault();nudge(-step,0)}
    if(e.key==='ArrowRight'){e.preventDefault();nudge(step,0)}
  });

  function collectScreenTargets(screenId){
    const sec=$('#'+screenId); if(!sec)return {};
    const out={};
    $$(editableSel,sec).forEach((el,i)=>{
      const id=el.id||(el.classList.contains('creditBtn')?'creditBtn_'+(el.dataset.i||i):'item_'+i);
      const k=screenId+':'+id;
      const r=layout[k]||inlineRect(el);
      out[id]={left:r.left,top:r.top,width:r.width,height:r.height,type:el.id==='wheelWrap'?'wheel':(el.classList.contains('editableLayout')?'layout':(el.classList.contains('kselect')?'select':'button')),key:k};
    });
    return out;
  }
  function ensureAllRendered(){
    try{renderIntro()}catch(e){}
    try{renderHome()}catch(e){}
    try{renderList()}catch(e){}
    try{renderAddEdit()}catch(e){}
    try{renderPredef()}catch(e){}
    try{renderHistory()}catch(e){}
    try{renderCredits()}catch(e){}
  }
  function exportAll(){
    const keep=current;
    ensureAllRendered();
    const screens={};
    ['intro','home','game','addedit','list','predef','history','credits'].forEach(id=>screens[id]=collectScreenTargets(id));
    const flat={};
    Object.entries(screens).forEach(([sid,items])=>Object.entries(items).forEach(([id,r])=>{
      flat[r.key]={left:r.left,top:r.top,width:r.width,height:r.height,type:r.type,screen:sid,id};
    }));
    Object.entries(popupDefaults).forEach(([p,items])=>Object.entries(items).forEach(([id,r])=>{
      flat[p+':'+id]={...r,screen:p,id};
    }));
    Object.entries(layout).forEach(([k,r])=>{flat[k]={...(flat[k]||{}),...r,saved_override:true}});
    const obj={version:32,base:'quimica_roleta_1a1',exported_at:new Date().toISOString(),screens,popups:popupDefaults,flat_layout:flat,applied_default_layout:DEFAULT_APPLIED_LAYOUT,layout};
    download('layout_roleta_quimica_todos_botoes_v32.json',JSON.stringify(obj,null,2),'application/json');
    toast('Exportei todos os botões/selects de todas as telas.');
    show(keep); schedule();
  }
  $('#editExportAll').onclick=exportAll;
  $('#editResetScreen').onclick=()=>{
    const prefix=current+':';
    Object.keys(layout).filter(k=>k.startsWith(prefix)||k.startsWith('popup:'+current+':')).forEach(k=>delete layout[k]);
    Object.entries(DEFAULT_APPLIED_LAYOUT).forEach(([k,v])=>{if(k.startsWith(prefix)||k.startsWith('popup:'+current+':'))layout[k]={...v};});
    save(STORE,layout);
    selected=null;updatePanel(null);drawBoxes();
    toast('Tela atual voltou para o layout aplicado.');
  };
  $('#editImportBtn').onclick=()=>$('#editImport').click();
  $('#editImport').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=()=>{
      try{
        const obj=JSON.parse(rd.result);
        let incoming=obj.layout||obj.flat_layout||obj.flat||obj;
        if(obj.screens){
          incoming={...incoming};
          Object.entries(obj.screens).forEach(([sid,items])=>Object.entries(items).forEach(([id,r])=>{
            incoming[r.key||sid+':'+id]={left:r.left,top:r.top,width:r.width,height:r.height};
          }));
        }
        Object.entries(incoming).forEach(([k,v])=>{
          if(v&&v.left!==undefined)layout[k]={left:v.left,top:v.top,width:v.width,height:v.height};
        });
        save(STORE,layout);
        drawBoxes();
        toast('Layout importado.');
      }catch(err){toast('JSON inválido.')}
    };
    rd.readAsText(f,'utf-8');e.target.value='';
  };

  // DS_ROULETTE_INTRO_LAYOUT_V1: apply saved layout before the cinematic reveals the controls.
  const oldRenderIntro=renderIntro;
  renderIntro=function(){
    const result=oldRenderIntro.apply(this,arguments);
    const intro=$('#introContent');
    if(intro) $$(editableSel,intro).forEach(el=>{if(key(el))applyOne(el)});
    return result;
  };
  const oldShow=show;
  show=function(id){oldShow(id);schedule();if(id==='home')setTimeout(()=>{if(current==='home'&&!$('#overlay').classList.contains('show'))PROF.primeiraVisita()},900)};
  const oldPopup=popup;
  popup=function(html,w=820,h=520,bg='popup genérico HD.png',closeOnOutside=false){const ret=oldPopup(html,w,h,bg,closeOnOutside);schedule();return ret};
  const oldClose=closePopup;
  closePopup=function(){oldClose();selected=null;updatePanel(null);schedule()};
  new MutationObserver(schedule).observe(stage,{childList:true,subtree:true});
  schedule();
}
initLayoutEditorV3();
PROF.iniciar({popup:(...a)=>popup(...a),closePopup:()=>closePopup(),toast:t=>toast(t),esc,mudou:()=>{if(current==='home')renderHome()}});

$('#spinBtn').onclick=spin;$('#spinBtn2').onclick=spin;$('#gameBack').onclick=endGame;
// O efeito líquido antes era redesenhado a ~60 FPS mesmo com a roleta parada.
// Manter a textura estática reduz drasticamente CPU/GPU e consumo de bateria em tablets.
const gameBackBtn=$('#gameBack'),gameBackImg=$('#gameBack img');
if(gameBackBtn&&gameBackImg){
  gameBackBtn.onmouseenter=()=>{gameBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||gameBackImg.src};
  gameBackBtn.onmouseleave=()=>{gameBackImg.src=A['setavoltar.png']||gameBackImg.src};
  gameBackBtn.onmousedown=()=>{gameBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||gameBackImg.src};
  gameBackBtn.onmouseup=()=>{gameBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||gameBackImg.src};
}
$('#creditsBack').onclick=()=>show('intro');
const creditsBackBtn=$('#creditsBack'),creditsBackImg=$('#creditsBack img');
if(creditsBackBtn&&creditsBackImg){
  creditsBackBtn.onmouseenter=()=>{creditsBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||creditsBackImg.src};
  creditsBackBtn.onmouseleave=()=>{creditsBackImg.src=A['setavoltar.png']||creditsBackImg.src};
  creditsBackBtn.onmousedown=()=>{creditsBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||creditsBackImg.src};
  creditsBackBtn.onmouseup=()=>{creditsBackImg.src=A['setavoltar_hover.png']||A['setavoltar.png']||creditsBackImg.src};
}

function installMobileButtonGlow(){
  const isTouch=matchMedia('(pointer: coarse)').matches||'ontouchstart'in window;
  if(!isTouch||window.__mobileGlowInstalled)return;
  window.__mobileGlowInstalled=true;

  const glowSelector='button,.kbtn,.stdBtn,.nativeBtn,.rotateCard button';

  function srcHover(img){
    if(!img||!img.src)return null;
    const cur=img.getAttribute('src')||'';
    // Quando o botão usa assets base64 no objeto A, usa o filename guardado em data-normal/data-hover.
    if(img.dataset&&img.dataset.hoverSrc)return img.dataset.hoverSrc;
    return null;
  }

  function findButtonTarget(e){
    return e.target&&e.target.closest?e.target.closest(glowSelector):null;
  }

  function activate(btn){
    if(!btn)return;
    btn.classList.add('touchGlow');

    const img=btn.querySelector&&btn.querySelector('img');
    if(img){
      if(!img.dataset.normalSrc)img.dataset.normalSrc=img.getAttribute('src')||img.src||'';
      const normalName=img.dataset.assetName||'';
      if(normalName&&A[normalName.replace('.png','_hover.png')]){
        img.dataset.hoverSrc=A[normalName.replace('.png','_hover.png')];
      }
      if(img.dataset.hoverSrc)img.src=img.dataset.hoverSrc;
    }

    // Casos específicos que já usam hover por JS
    if(btn.id==='creditsBack'){
      const im=btn.querySelector('img');
      if(im)im.src=A['setavoltar_hover.png']||A['setavoltar.png']||im.src;
    }
    if(btn.id==='gameBack'){
      const im=btn.querySelector('img');
      if(im)im.src=A['setavoltar_hover.png']||A['setavoltar.png']||im.src;
    }
  }

  function deactivate(btn){
    if(!btn)return;
    btn.classList.remove('touchGlow');

    const img=btn.querySelector&&btn.querySelector('img');
    if(img&&img.dataset.normalSrc){
      img.src=img.dataset.normalSrc;
    }

    if(btn.id==='creditsBack'){
      const im=btn.querySelector('img');
      if(im)im.src=A['setavoltar.png']||im.src;
    }
    if(btn.id==='gameBack'){
      const im=btn.querySelector('img');
      if(im)im.src=A['setavoltar.png']||im.src;
    }
  }

  let activeBtn=null;

  document.addEventListener('pointerdown',e=>{
    if(e.pointerType&&e.pointerType!=='touch'&&e.pointerType!=='pen')return;
    activeBtn=findButtonTarget(e);
    activate(activeBtn);
  },true);

  document.addEventListener('pointerup',e=>{
    deactivate(activeBtn);
    activeBtn=null;
  },true);

  document.addEventListener('pointercancel',e=>{
    deactivate(activeBtn);
    activeBtn=null;
  },true);

  document.addEventListener('touchstart',e=>{
    activeBtn=findButtonTarget(e);
    activate(activeBtn);
  },{capture:true,passive:true});

  document.addEventListener('touchend',e=>{
    deactivate(activeBtn);
    activeBtn=null;
  },{capture:true,passive:true});

  document.addEventListener('touchcancel',e=>{
    deactivate(activeBtn);
    activeBtn=null;
  },{capture:true,passive:true});
}
installMobileButtonGlow();

const mobileRotateOverlay=$('#mobileRotateOverlay');
if(mobileRotateOverlay&&mobileRotateOverlay.parentElement!==document.body)document.body.appendChild(mobileRotateOverlay);
const forcePortraitBtn=$('#forcePortraitBtn');
if(forcePortraitBtn){
  forcePortraitBtn.onclick=e=>{
    e.preventDefault();e.stopPropagation();
    document.body.classList.add('forcePortrait');
    fit();
  };
}
const fullscreenMobileBtn=$('#fullscreenMobileBtn');
if(fullscreenMobileBtn){
  const reqFs=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
  const canFs=!!(reqFs&&(document.fullscreenEnabled||document.webkitFullscreenEnabled));
  if(!canFs){
    fullscreenMobileBtn.style.display='none';
  }else{
    fullscreenMobileBtn.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      try{
        const res=reqFs.call(document.documentElement);
        if(res&&typeof res.then==='function'){
          res.then(()=>setTimeout(fit,350)).catch(()=>toast('Tela cheia indisponível neste navegador.'));
        }else{
          setTimeout(fit,350);
        }
      }catch(_){
        toast('Tela cheia indisponível neste navegador.');
      }
    };
  }
}
let audioUnlocked=false;
const audioUnlockState=new WeakMap();
function primeAudioEl(el){
  if(!el||audioUnlockState.get(el))return true;
  if(!el.paused&&!el.ended){audioUnlockState.set(el,true);return true}
  try{
    const prevMuted=el.muted;
    el.muted=true;
    const p=el.play();
    if(p&&typeof p.then==='function'){
      p.then(()=>{
        try{el.pause();el.currentTime=0;}catch(_){}
        el.muted=prevMuted;
        audioUnlockState.set(el,true);
        if(audioUnlockState.get(okSound)&&audioUnlockState.get(errSound))audioUnlocked=true;
      }).catch(()=>{el.muted=prevMuted;});
    }else{
      try{el.pause();el.currentTime=0;}catch(_){}
      el.muted=prevMuted;
      audioUnlockState.set(el,true);
    }
  }catch(_){}
  return !!audioUnlockState.get(el);
}
function unlockMobileAudio(){
  if(audioUnlocked)return true;
  primeAudioEl(okSound);
  primeAudioEl(errSound);
  if(audioUnlockState.get(okSound)&&audioUnlockState.get(errSound)){
    audioUnlocked=true;
    return true;
  }
  return false;
}
const audioUnlockEvents=['touchstart','pointerdown','click'];
const handleAudioUnlock=()=>{
  if(unlockMobileAudio()){
    audioUnlockEvents.forEach(ev=>document.removeEventListener(ev,handleAudioUnlock,true));
  }
};
audioUnlockEvents.forEach(ev=>document.addEventListener(ev,handleAudioUnlock,{capture:true,passive:true}));
function rouletteStartupFailure(error){
  console.warn('Nao foi possivel concluir o carregamento inicial:',error);
  const status=$('#startupStatus'),continueButton=$('#startupContinue'),retryButton=$('#startupRetry');
  if(status)status.textContent='Falha no carregamento inicial. Tente novamente ou continue com os recursos dispon\u00edveis.';
  if(continueButton){
    continueButton.hidden=false;
    continueButton.disabled=false;
    continueButton.textContent='Continuar com recursos dispon\u00edveis';
    continueButton.onclick=()=>{
      document.body.classList.remove('startupLoading');
      $('#startupLoader')?.remove();
      setAssets();
      bootIntro();
    };
  }
  if(retryButton){retryButton.hidden=false;retryButton.disabled=false;retryButton.onclick=()=>location.reload()}
}
const startup=window.ROULETTE_PRELOADER;
if(startup?.start){
  startup.start({
    assets:A,
    db:DB,
    presets:PRE,
    audioBindings:[
      {key:'musicadefundo extendida (Remix).mp3',audio:bgm},
      {key:'copoenchendo.mp3',audio:okSound},
      {key:'copo quebrando.mp3',audio:errSound}
    ],
    onReady:()=>{setAssets();bootIntro()}
  }).catch(rouletteStartupFailure);
}else{
  rouletteStartupFailure(new Error('Preloader indisponivel'));
}
})();
