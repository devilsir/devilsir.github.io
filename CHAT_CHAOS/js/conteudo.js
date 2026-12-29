/* CHAT CHAOS · conteúdo: questões (com as do professor), gírias, pistas palavra por palavra, sorteio e coleção de cartas. */
(()=>{
'use strict';
const {guardar,embaralhar,esc}=CC;
const nn=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const MUNDOS=[
 {nome:'Grupo da turma',curto:'Grupo',texto:'Siglas e recados das conversas de todo dia.',cor:'#7fe3d6',onde:'grupo da turma'},
 {nome:'Lobby do jogo',curto:'Lobby',texto:'O vocabulário de quem joga em equipe.',cor:'#7ee08f',onde:'lobby · partida em andamento'},
 {nome:'Feed',curto:'Feed',texto:'Posts, memes, elogios e tendências.',cor:'#ff9ab8',onde:'publicação em alta'},
 {nome:'Live',curto:'Live',texto:'Chat ao vivo, fóruns e debates.',cor:'#ffc94d',onde:'ao vivo agora'},
 {nome:'BOOMER.EXE',curto:'Chefão',texto:'Traduza mensagens inteiras e desligue o vírus.',cor:'#c8f07a',onde:'transmissão pirata'}
];

/* ---------- gírias ---------- */
const giria=new Map(CC.girias.map(g=>[nn(g.t),g]));
const achar=t=>giria.get(nn(t))||null;
const ESPECIAIS={'GL/HF':'GL ?/?HF','GGWP':'GG ?WP','sweat / sweaty':'sweat(?:y|s)?','it’s giving…':"(?:it[’']s )?giving",'follow back':'follow(?:ed|s)? back','reels':'reels?','soft launch':'soft launch(?:ed|es)?','hard launch':'hard launch(?:ed|es)?','rage quit':'rage quits?','GGs':'GGs','story':'stor(?:y|ies)'};
const formas=new Map();
function regexDe(t){
 if(formas.has(t))return formas.get(t);
 let r;
 if(t==='W / L')r=/(?<![\w’'])[WL](?![\w’'])/g;
 else{const base=ESPECIAIS[t]||t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/’/g,"[’']"),fim=ESPECIAIS[t]||nn(t).length<3?'':"(?:s|es|d|ed|ing|r|y|[a-z](?:ed|ing|y))?";r=new RegExp(`(?<![\\w@’'])${base}${fim}(?![\\w])`,'gi')}
 formas.set(t,r);return r;
}
const termosEm=texto=>CC.girias.filter(g=>nn(g.t).length>1&&!['story','sound','share','reaction'].includes(g.t)).filter(g=>{const r=regexDe(g.t);r.lastIndex=0;return r.test(texto)});

/* ---------- questões do professor (mesmo formato e mesma chave da versão anterior) ---------- */
const CHAVE_MINHAS='chatChaos.customQuestions.v2';
const inteiro=v=>typeof v==='number'&&Number.isInteger(v)||typeof v==='string'&&/^\d+$/.test(v);
const corta=(v,n=4000)=>String(v??'').slice(0,n);
function validar(q){return !!q&&typeof q==='object'&&inteiro(q.chapter)&&+q.chapter<=3&&Array.isArray(q.answers)&&q.answers.length===4&&inteiro(q.correct)&&+q.correct<=3&&String(q.prompt||'').trim()!==''}
function normalizar(lista){
 const vistos=new Set();
 return (Array.isArray(lista)?lista:[]).filter(validar).map((q,i)=>({id:corta(q.id||`antiga_${i}`,100),chapter:+q.chapter,mode:corta(q.mode||'Decode the Chat'),prompt:corta(q.prompt),chat:corta(q.chat),slang:corta(q.slang),answers:q.answers.map(a=>corta(a,9000)),correct:+q.correct,explain:corta(q.explain),contextPt:corta(q.contextPt),...(inteiro(q.replaces)&&+q.replaces<CC.questoes.length?{replaces:+q.replaces}:{})}))
  .filter(q=>!vistos.has(q.id)&&vistos.add(q.id));
}
const par=a=>{const m=String(a).match(/^EN:\s*([\s\S]*?)\s*\|\|\s*PT:\s*([\s\S]*)$/i);return m?[m[1],m[2]||m[1]]:[String(a),String(a)]};
let minhas=normalizar(guardar.ler(CHAVE_MINHAS,[]));
const paraJogo=q=>({z:q.chapter,modo:q.mode,p:q.prompt,chat:q.chat,op:q.answers.map(par),c:q.correct,ex:q.explain,g:q.slang,nota:q.contextPt,minha:true});
/* id: "q12" = questão 12 do banco (com a edição do professor, se houver); outro texto = questão criada por ele */
function questao(id){
 if(/^b\d+$/.test(id))return CC.chefao[+id.slice(1)]||null;
 if(/^q\d+$/.test(id)){const n=+id.slice(1),t=minhas.find(m=>m.replaces===n);return t?paraJogo(t):CC.questoes[n]||null}
 const m=minhas.find(m=>m.id===id);return m?paraJogo(m):null;
}
const todas=()=>[...CC.questoes.keys()].map(i=>'q'+i).concat(minhas.filter(m=>m.replaces===undefined).map(m=>m.id));

/* ---------- sorteio: nível, sem repetir gíria na partida e fugindo do que caiu há pouco ---------- */
const CHAVE_VISTAS='chatChaos.vistas.v1';
let vistas=guardar.ler(CHAVE_VISTAS,[]);if(!Array.isArray(vistas))vistas=[];
const LEVE=/Fill the Blank|Reply Simulator|Meme Caption|Build the Reply|Meaning Match/i,FUNDO=/Context Check|Tone Check|Impostor|Emergency|Decode|Meaning Changes/i;
function peso(q,nivel){
 const texto=q.chat.length/60+q.op.reduce((n,o)=>n+o[0].length,0)/160,leve=LEVE.test(q.modo),fundo=FUNDO.test(q.modo);
 if(nivel==='facil')return 3-texto+(leve?1.6:0)+Math.random()*2.4;
 if(nivel==='dificil')return texto*1.3+(fundo?1:0)-(leve?.8:0)+Math.random()*2;
 return (fundo?.6:0)+Math.random()*3;
}
function sortear(zona,n,nivel,usadas=[]){
 const recentes=new Set(vistas),fora=new Set(usadas),porZona=[[],[],[],[]];
 for(const id of todas()){const q=questao(id);if(!q||zona!==null&&q.z!==zona||fora.has(id))continue;porZona[q.z].push({id,q,w:peso(q,nivel)-(recentes.has(id)?5:0)+(q.minha?2.5:0)})}
 porZona.forEach(l=>l.sort((a,b)=>b.w-a.w));
 const ids=[],girias=new Set(usadas.map(id=>nn(questao(id)?.g)).filter(Boolean)),zonas=zona===null?embaralhar([0,1,2,3]):[zona];
 for(const repetir of [false,true])while(ids.length<n){let andou=false;
  for(const z of zonas){if(ids.length>=n)break;const k=porZona[z].findIndex(x=>repetir||!girias.has(nn(x.q.g)));if(k<0)continue;const [x]=porZona[z].splice(k,1);ids.push(x.id);girias.add(nn(x.q.g));andou=true}
  if(!andou)break}
 return embaralhar(ids);
}
function marcarVista(id){vistas=vistas.filter(x=>x!==id);vistas.push(id);vistas=vistas.slice(-140);guardar.gravar(CHAVE_VISTAS,vistas)}

/* ---------- pistas: o sentido de cada palavra comum, nunca o da gíria em jogo ---------- */
const siglas=new Set(CC.girias.map(g=>nn(g.t)));
function sentidos(w){
 w=w.toLowerCase().replace(/’/g,"'");const ficha=k=>Object.hasOwn(CC.palavras,k)?CC.palavras[k]:null;
 const extra=k=>Object.hasOwn(CC.pistas,k)?CC.pistas[k].split(' / '):null,base=w.replace(/'s$/,''),f=ficha(w)||(extra(w)?null:ficha(base));
 if(!f)return extra(w)||extra(base)||[];
 return f?(f.length>1?f.map(s=>s[0]):f[0][0].split(' / ')).filter(Boolean):[];
}
const PALAVRA=/[A-Za-z0-9@]+(?:[’'][A-Za-z]+)?/g;
function comPistas(texto,termo){
 const marcas=[];if(termo){const r=regexDe(termo);r.lastIndex=0;for(const m of texto.matchAll(r))marcas.push([m.index,m.index+m[0].length])}
 const comum=t=>{let s='',p=0;for(const m of t.matchAll(PALAVRA)){s+=esc(t.slice(p,m.index));p=m.index+m[0].length;const e=siglas.has(nn(m[0]))||/^(?:the|an?)$/i.test(m[0])?[]:sentidos(m[0]),fim=t.slice(p).match(/^[.,!?;:…]+/)?.[0]||'';if(e.length){s+=`<span class="w" title="${esc(e.join(' / '))}"><b>${esc(m[0]+fim)}</b><i>${esc(e[0])}</i></span>`;p+=fim.length}else s+=esc(m[0])}return s+esc(t.slice(p))};
 let s='',p=0;for(const [a,b] of marcas){s+=comum(texto.slice(p,a))+`<mark>${esc(texto.slice(a,b))}</mark>`;p=b}return s+comum(texto.slice(p));
}
/* duas palavras por alternativa, na mesma medida para todas: ajuda sem apontar a certa */
function pistasDaOpcao(texto){
 const vistas=new Set(),l=[];for(const m of texto.matchAll(PALAVRA)){const w=m[0].toLowerCase();if(w.length<4||vistas.has(w)||siglas.has(nn(w)))continue;vistas.add(w);const e=sentidos(w);if(e.length)l.push([w,e[0]])}
 return l.sort((a,b)=>b[0].length-a[0].length).slice(0,2);
}
function listaDePistas(q,n=12){
 const s=new Set(),l=[];for(const m of (q.chat+' '+q.op.map(o=>o[0]).join(' ')).matchAll(PALAVRA)){const w=m[0].toLowerCase();if(w.length<3||s.has(w)||siglas.has(nn(w)))continue;s.add(w);const e=sentidos(w);if(e.length)l.push([w,e.slice(0,2).join(' / ')])}
 return l.sort((a,b)=>b[0].length-a[0].length).slice(0,n).sort((a,b)=>a[0].localeCompare(b[0]));
}
/* mensagem entre aspas é fala; sem aspas é a descrição da cena */
function falas(chat){
 return String(chat||'').split('\n').map(l=>{const m=l.trim().match(/^[“"]([\s\S]*)[”"]\s*([\p{Extended_Pictographic}\uFE0F\s]*)$/u);return m&&!/[“”"]/.test(m[1])?{texto:(m[1]+(m[2]?' '+m[2].trim():'')).trim(),fala:true}:{texto:l.trim(),fala:false}}).filter(f=>f.texto);
}

/* ---------- coleção: cada acerto rende até três estrelas por gíria ---------- */
const CHAVE_CARTAS='chatChaos.slangdex.v1';
let cartas=guardar.ler(CHAVE_CARTAS,{});if(!cartas||typeof cartas!=='object'||Array.isArray(cartas))cartas={};
const idCarta=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/[^a-z0-9]+/g,'-');
const nivelCarta=t=>Math.min(3,Number(cartas[idCarta(t)])||0);
function ganharCarta(t){const g=achar(t);if(!g)return null;const antes=nivelCarta(g.t);if(antes<3){cartas[idCarta(g.t)]=antes+1;guardar.gravar(CHAVE_CARTAS,cartas)}return {g,nova:antes===0,estrelas:Math.min(3,antes+1)}}

Object.assign(CC,{MUNDOS,nn,achar,termosEm,regexDe,questao,todas,sortear,marcarVista,sentidos,comPistas,pistasDaOpcao,listaDePistas,falas,nivelCarta,ganharCarta,
 totalCartas:()=>CC.girias.filter(g=>nivelCarta(g.t)).length,
 professor:{validar,normalizar,par,lista:()=>minhas,trocar(l){minhas=normalizar(l);return guardar.gravar(CHAVE_MINHAS,minhas)}}});
})();
