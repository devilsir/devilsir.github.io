/* Progresso salvo neste aparelho (localStorage). A versão 2 lê e converte os saves da versão 1. */
(function(){
  window.EQ = window.EQ || {};
  const KEY='englishQuestLostSignal.v1';              // mesma chave de antes, para não perder o progresso
  const BACKUP_KEY='englishQuestLostSignal.backup';
  const OLD_KEY='englishQuestLostSignal.v1-original'; // cópia intocada do save antigo, feita na conversão
  const VERSION=2, MAX_SESSIONS=600, GRADES=[6,7,8,9];
  const now=()=>new Date().toISOString();
  const uid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const str=(v,max)=>String(v??'').slice(0,max||400);
  const list=v=>Array.isArray(v)?v:[];
  const gradeOf=g=>GRADES.includes(+g)?+g:6;

  const settings=()=>({sound:true,voice:true,music:false,volume:.8,size:1,contrast:false,readable:false,motion:'auto',translate:false,options:4});
  const defaults=()=>({version:VERSION,createdAt:now(),updatedAt:now(),profiles:[],activeProfileId:null,sessions:[],customQuestions:[],settings:settings()});
  const newProfile=(name,grade)=>({id:uid('p'),nickname:str(name,24).trim()||'Explorer',grade:gradeOf(grade),bars:{},review:[]});

  /** 1 a 4 barras de sinal, conforme os acertos de primeira. Terminar já vale uma. */
  const barsFor=pct=>pct>=90?4:pct>=70?3:pct>=45?2:1;

  function cleanSettings(s){
    const d=settings(); if(!isObj(s))return d;
    ['sound','voice','music','contrast','readable','translate'].forEach(k=>{if(typeof s[k]==='boolean')d[k]=s[k]});
    if(s.volume>=0&&s.volume<=1)d.volume=+s.volume;
    if([1,1.15,1.35].includes(+s.size))d.size=+s.size;
    if(['auto','on','off'].includes(s.motion))d.motion=s.motion;
    if([2,3,4].includes(+s.options))d.options=+s.options;
    return d;
  }
  function cleanQuestion(q){
    if(!isObj(q)||!str(q.prompt).trim())return null;
    let type=q.type, answer=q.answer, options=list(q.options).map(o=>str(o,200).trim()).filter(Boolean);
    if(type==='choice'){answer=str(answer,200).trim();options=[...new Set([answer,...options])].filter(Boolean);if(options.length<2)type='write'} // "resposta curta" antiga: só tinha a resposta na tela
    if(type==='write'){answer=str(answer,200).trim();if(!answer)return null}
    else if(type==='match'){answer=list(answer).filter(p=>Array.isArray(p)&&p.length===2).map(p=>[str(p[0],160),str(p[1],160)]);if(answer.length<2)return null}
    else if(type==='sentence'||type==='order'){answer=list(answer).map(w=>str(w,200).trim()).filter(Boolean);if(answer.length<2)return null}
    else if(type!=='choice')return null;
    const accept=(Array.isArray(q.accept)?q.accept:list(q.acceptedAlternatives)).filter(a=>typeof a==='string'&&a.trim()).map(a=>str(a,200).trim());
    return {id:str(q.id,60)||uid('custom'),grade:gradeOf(q.grade),type,prompt:str(q.prompt,500),answer,options:type==='choice'?options:[],accept,hint:str(q.hint,300),explanation:str(q.explanation,400),category:str(q.category,60)||'Personalizada',pt:str(q.pt,400)};
  }
  function cleanProfile(p){
    if(!isObj(p)||!p.id)return null;
    const o=newProfile(p.nickname,p.grade); o.id=str(p.id,60);
    if(isObj(p.bars))Object.entries(p.bars).forEach(([k,v])=>{if(+v>=1&&+v<=4)o.bars[str(k,20)]=Math.round(+v)});
    o.review=list(p.review).map(x=>str(x,60)).slice(-60);
    return o;
  }
  function cleanSession(s){
    if(!isObj(s)||!Array.isArray(s.answers))return null;
    const answers=s.answers.filter(isObj).map(a=>({q:str(a.q,60),c:str(a.c,60)||'Outro',first:!!a.first,tries:Math.max(0,+a.tries||0)}));
    return {id:str(s.id,60)||uid('s'),at:str(s.at,40)||now(),mode:str(s.mode,20),missionId:s.missionId?str(s.missionId,20):null,grade:gradeOf(s.grade),label:str(s.label,120),profileId:s.profileId?str(s.profileId,60):null,seconds:Math.max(0,Math.round(+s.seconds||0)),done:!!s.done,first:answers.filter(a=>a.first).length,total:Math.max(answers.length,+s.total||0),answers,self:str(s.self,40),text:str(s.text,600)};
  }
  /** Save da versão 1: recalcula os acertos de primeira a partir das tentativas registradas. */
  function fromV1(v){
    const d=defaults(), s=isObj(v.settings)?v.settings:{};
    d.createdAt=str(v.createdAt,40)||now();
    d.settings=cleanSettings({sound:s.sound,music:s.music,contrast:s.contrast==='high',readable:s.dyslexia,translate:s.portugueseSupport,motion:s.reducedMotion?'off':'auto',size:s.projector||+s.fontScale>=1.3?1.35:+s.fontScale>=1.15?1.15:1,options:+s.supportLevel===1?2:+s.supportLevel===2?3:4});
    list(v.sessions).forEach(o=>{
      if(!isObj(o)||!list(o.answers).length)return;
      const by=new Map();
      o.answers.filter(isObj).forEach(a=>{const k=str(a.questionId,60),e=by.get(k)||{q:k,c:a.category,first:false,tries:0};if(!e.tries&&a.correct&&!a.skipped)e.first=true;e.tries++;by.set(k,e)});
      const ex=isObj(o.exitTicket)?o.exitTicket:{},self={'I need more practice':'pouco','I am developing':'quase','I feel secure':'bem'}[ex.self]||'';
      d.sessions.push(cleanSession({id:o.id,at:o.endedAt||o.startedAt,mode:o.mode==='quick'?'challenge':o.mode,missionId:o.missionId,grade:o.grade,label:o.label,profileId:o.profileId,seconds:o.durationSeconds,done:!!o.endedAt,total:o.total,answers:[...by.values()],self,text:ex.application||ex.reflection}));
    });
    list(v.profiles).forEach(p=>{
      const n=cleanProfile(p); if(!n)return;
      const mine=d.sessions.filter(x=>x.profileId===n.id);
      list(p.completed).forEach(id=>{const best=Math.max(0,...mine.filter(x=>x.missionId===id&&x.total).map(x=>100*x.first/x.total));n.bars[str(id,20)]=barsFor(best)});
      if(p.id==='demo-student'&&!mine.length&&!Object.keys(n.bars).length)return; // aluno de demonstração sem uso
      d.profiles.push(n);
    });
    list(v.classes).forEach(c=>list(c?.students).forEach(st=>{if(/^s-\d+/.test(st?.id)&&!d.profiles.some(p=>p.nickname.toLowerCase()===str(st.nickname).toLowerCase()))d.profiles.push(newProfile(st.nickname,c.grade))}));
    d.customQuestions=list(v.customQuestions).filter(q=>!['discussion','oral','exit'].includes(q?.format)).map(cleanQuestion).filter(Boolean);
    d.activeProfileId=d.profiles.some(p=>p.id===v.activeProfileId)?v.activeProfileId:d.profiles[0]?.id||null;
    return d;
  }
  function normalize(v){
    if(!isObj(v)||!Array.isArray(v.profiles)||!Array.isArray(v.sessions))throw new Error('Este arquivo não é um backup do English Quest.');
    if(!(v.version>=2))return fromV1(v);
    const d=defaults();
    d.createdAt=str(v.createdAt,40)||now(); d.settings=cleanSettings(v.settings);
    d.profiles=v.profiles.map(cleanProfile).filter(Boolean); d.sessions=v.sessions.map(cleanSession).filter(Boolean).slice(-MAX_SESSIONS);
    d.customQuestions=list(v.customQuestions).map(cleanQuestion).filter(Boolean);
    d.activeProfileId=d.profiles.some(p=>p.id===v.activeProfileId)?v.activeProfileId:d.profiles[0]?.id||null;
    return d;
  }
  const read=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  let notice='';
  function load(){
    const raw=read(KEY); if(!raw)return defaults();
    try{
      const v=JSON.parse(raw), d=normalize(v);
      // cópia de segurança uma vez por visita, e não a cada resposta: assim ela não estraga junto com o principal
      try{localStorage.setItem(v.version>=2?BACKUP_KEY:OLD_KEY,raw)}catch(e){}
      return d;
    }catch(err){
      try{const d=normalize(JSON.parse(read(BACKUP_KEY)));notice='O progresso principal estava danificado. Recuperei a cópia de segurança.';return d}
      catch(e){notice='Não foi possível ler o progresso anterior. Comecei um novo.';return defaults()}
    }
  }
  let data=load(), timer=null, dirty=false;
  function write(){
    clearTimeout(timer); if(!dirty)return true; data.updatedAt=now();
    for(let i=0;i<3;i++){
      try{localStorage.setItem(KEY,JSON.stringify(data));dirty=false;return true}
      catch(err){if(data.sessions.length>40)data.sessions=data.sessions.slice(Math.ceil(data.sessions.length/3));else break} // sem espaço: solta as sessões mais antigas
    }
    if(EQ.App)EQ.App.toast('Não consegui salvar neste aparelho. Verifique o espaço ou a navegação anônima.');
    return false;
  }
  function save(immediate){dirty=true;clearTimeout(timer);if(immediate)write();else timer=setTimeout(write,150)}
  addEventListener('pagehide',write); document.addEventListener('visibilitychange',()=>{if(document.hidden)write()});

  const activeProfile=()=>data.profiles.find(p=>p.id===data.activeProfileId)||null;
  const update=fn=>{fn(data);save(true);return data};
  function enter(name,grade){
    const n=str(name,24).trim(); let p=data.profiles.find(x=>x.nickname.toLowerCase()===n.toLowerCase());
    if(!p){p=newProfile(n,grade);data.profiles.push(p)}else if(grade)p.grade=gradeOf(grade);
    data.activeProfileId=p.id;save(true);return p;
  }
  function markReview(id,wrong){
    const p=activeProfile(); if(!p)return; const had=p.review.includes(id);
    if(wrong&&!had)p.review.push(id); else if(!wrong&&had)p.review=p.review.filter(x=>x!==id); else return; save();
  }
  function addSession(s){
    const c=cleanSession(Object.assign({id:uid('s'),at:now()},s)); if(!c)return null;
    data.sessions.push(c); if(data.sessions.length>MAX_SESSIONS)data.sessions=data.sessions.slice(-MAX_SESSIONS);
    save(true); return c;
  }
  const patchSession=(id,o)=>update(d=>{const s=d.sessions.find(x=>x.id===id);if(s){if(o.self!=null)s.self=str(o.self,40);if(o.text!=null)s.text=str(o.text,600)}});
  const exportJSON=()=>JSON.stringify({app:'English Quest: The Lost Signal',exportedAt:now(),payload:data},null,2);
  function importJSON(text){const v=JSON.parse(text),d=normalize(isObj(v)&&v.payload?v.payload:v);try{localStorage.setItem(BACKUP_KEY,JSON.stringify(data))}catch(e){}data=d;save(true);return data}
  function reset(){const keep=data.settings;data=defaults();data.settings=keep;try{localStorage.setItem(BACKUP_KEY,read(KEY)||'')}catch(e){}save(true)}

  EQ.Store={get:()=>data,update,save,write,reset,activeProfile,enter,markReview,addSession,patchSession,barsFor,cleanQuestion,exportJSON,importJSON,takeNotice(){const n=notice;notice='';return n},KEY,OLD_KEY,BACKUP_KEY,uid};
})();
