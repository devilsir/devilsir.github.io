/* Condutor das questões: uma por tela, com pista do guia, tradução, fala e jogo em equipes. */
(function(){
  window.EQ=window.EQ||{};
  const esc=EQ.esc, icon=EQ.icon;
  const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const plain=s=>String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.!?,;:]+/g,'').replace(/\s+/g,' ').trim();
  const TASK={choice:'Escolha a resposta',sentence:'Toque nas palavras e monte a frase',match:'Ligue cada item ao seu par',order:'Toque na ordem certa: 1, 2, 3…',room:'Arraste o objeto, ou toque no lugar certo',write:'Escreva a resposta em inglês'};
  const GAP=/_{2,}/;

  /* Quarto: posição de cada lugar na imagem (em %), base do objeto. */
  const ZONES=[
    {v:'next to the window',x:32.6,y:67,say:'beside the window'},{v:'on the bed',x:16.2,y:72,say:'on top of the bed'},
    {v:'between the chairs',x:49.6,y:58.3,say:'in the middle of the two chairs'},{v:'in front of the sofa',x:50.6,y:92,say:'before the sofa'},
    {v:'under the desk',x:81,y:82,say:'below the desk'},{v:'behind the door',x:76.2,y:50,say:'at the back of the door'}
  ];
  const THINGS={lamp:12.5,shoes:11,rug:21,key:8,pillow:13.5,plant:13};
  const LABELS=[['window',20,31],['bed',15,84],['chair',38.5,48],['chair',60.5,48],['sofa',50.6,69],['desk',87,63],['door',84,26]];

  class Runner{
    /** o: {questions, guide, message, teams, meta:{mode,missionId,grade,label}, onDone(resumo), onExit()} */
    constructor(root,o){
      this.root=root;this.o=o;this.qs=o.questions;this.i=0;this.log=[];this.t0=Date.now();this.teams=(o.teams||[]).map(([name,color])=>({name,color,points:0}));this.turn=0;
      this.root.innerHTML=`${o.art?`<img class="horizonte" src="${o.art}" alt="" width="1200" height="1000">`:''}<section class="jogo">
        <header class="jogo-topo"><button class="ico" data-exit aria-label="Sair da missão">${icon('close')}</button>
          <div class="sinal"><canvas class="onda" role="progressbar" aria-label="Sinal recuperado" aria-valuemin="0" aria-valuemax="${this.qs.length}" aria-valuenow="0"></canvas>
          ${o.message?`<p class="mensagem" lang="en" aria-hidden="true">${o.message.split(' ').map(w=>`<span style="--n:${w.length}">${esc(w)}</span>`).join(' ')}</p>`:''}</div>
          <span class="conta" aria-hidden="true"></span></header>
        ${this.teams.length?`<div class="times">${this.teams.map(t=>`<div class="time" style="--time:${t.color}"><b>${esc(t.name)}</b><span>0</span></div>`).join('')}</div>`:''}
        <article class="papel questao"></article>
        <aside class="guia" aria-live="polite"></aside></section>`;
      this.wave=EQ.Wave.mount(this.root.querySelector('.onda'),0);
      this.root.querySelector('[data-exit]').addEventListener('click',()=>this.exit());
      this.key=e=>this.onKey(e);document.addEventListener('keydown',this.key);
      this.resize=()=>this.drawCables&&this.drawCables();addEventListener('resize',this.resize);
      this.render();
    }
    destroy(){if(this.dead)return;this.dead=true;document.removeEventListener('keydown',this.key);removeEventListener('resize',this.resize);this.wave.destroy();EQ.Audio.hush()}
    $(s){return this.root.querySelector(s)} all(s){return [...this.root.querySelectorAll(s)]}
    exit(){this.finish(false);this.o.onExit()}
    get q(){return this.qs[this.i]}

    /* ---------- tela da questão ---------- */
    render(){
      const q=this.q; if(!q)return this.finish(true);
      EQ.Audio.hush(); this.locked=false;this.tries=0;this.drawCables=null;this.st={};
      const p=this.$('.questao'), tr=EQ.Store.get().settings.translate;
      p.dataset.type=q.type; p.classList.remove('certo','entra');
      p.innerHTML=`<p class="tarefa">${q.listen?'Escute e responda':TASK[q.type]}</p>
        ${q.listen?`<button class="escuta" data-listen aria-label="Ouvir a gravação"><span>${icon('play')}</span><i></i><i></i><i></i><i></i><i></i><i></i><i></i></button><p class="transcricao" lang="en" hidden></p>`:''}
        <h1 class="enunciado" lang="en" tabindex="-1">${this.promptHTML(q)}</h1>
        <p class="traducao" lang="pt-BR" ${tr&&q.pt?'':'hidden'}>${esc(q.pt||'')}</p>
        <div class="area">${this['html_'+q.type](q)}</div>
        <footer class="ferramentas">${q.listen?'':`<button data-say>${icon('sound')}Ouvir</button>`}<button data-slow>${icon('slow')}Devagar</button>${q.pt?`<button data-pt aria-pressed="${!!tr}">${icon('talk')}Traduzir</button>`:''}${q.hint?`<button data-hint>${icon('bulb')}Pista</button>`:''}</footer>`;
      void p.offsetWidth; p.classList.add('entra');
      this.guide(''); this['bind_'+q.type](q);
      this.$('.conta').textContent=(this.i+1)+' de '+this.qs.length;
      this.$('[data-say]')?.addEventListener('click',()=>this.speak(false));this.$('[data-slow]').addEventListener('click',()=>this.speak(true));
      const l=this.$('[data-listen]');if(l)l.addEventListener('click',()=>this.speak(false));
      const pt=this.$('[data-pt]');if(pt)pt.addEventListener('click',()=>{const t=this.$('.traducao');t.hidden=!t.hidden;pt.setAttribute('aria-pressed',String(!t.hidden))});
      const h=this.$('[data-hint]');if(h)h.addEventListener('click',()=>this.hint());
      this.showTurn(); this.$('.enunciado').focus({preventScroll:true}); scrollTo(0,0);
      if(q.listen&&EQ.Store.get().settings.voice)setTimeout(()=>{if(this.q===q&&!this.dead&&!this.locked)this.speak(false)},450);
    }
    promptHTML(q){return esc(q.prompt).replace(GAP,'<span class="lacuna" aria-label="lacuna"></span>')}
    guide(text,opt){
      const g=this.$('.guia'), o=opt||{};
      if(!text){g.innerHTML='';g.classList.remove('ativa');return}
      const c=EQ.CURRICULUM.characters[this.o.guide]||EQ.CURRICULUM.characters.Echo;
      g.classList.add('ativa');g.dataset.tom=o.tone||'';
      g.innerHTML=`<img src="assets/arte/${c.art}.webp" alt="" width="96" height="102"><div class="balao"><p ${o.pt?'':'lang="en"'}>${o.title?`<b>${esc(o.title)}</b> `:''}${esc(text)}</p>${o.button||''}</div>`;
      if(innerWidth<760||g.getBoundingClientRect().bottom>innerHeight)g.scrollIntoView({block:'nearest',behavior:EQ.motion()?'smooth':'auto'});
    }
    hint(){const q=this.q;if(this.locked)return;EQ.Audio.tap();this.guide(q.hint);if(q.type==='room')this.$('.quarto').classList.add('nomes')}
    async speak(slow){
      const q=this.q,b=this.$('[data-listen]'),own=!String(q.id).startsWith('custom'),solved=this.locked;
      const text=q.listen||(solved?this.solution(q):q.prompt);
      if(b)b.classList.add('tocando');
      const ok=await EQ.Audio.say(own?q.id+(q.listen?'-o':solved?'-s':'-p'):null,text,slow);
      if(b)b.classList.remove('tocando');
      if(ok===false&&this.q===q&&!this.dead){if(q.listen){if(!EQ.Audio.hasEnglish()){const t=this.$('.transcricao');t.textContent=q.listen;t.hidden=false}}else if(!EQ.Audio.hasEnglish())EQ.App.toast('Este aparelho não tem voz em inglês para ler esta questão.')}
    }
    solution(q){
      if(q.type==='choice'||q.type==='write')return GAP.test(q.prompt)?q.prompt.replace(GAP,q.answer):q.answer;
      if(q.type==='sentence')return q.answer.join(' ')+(q.end||'.');
      if(q.type==='room')return q.prompt;
      return q.answer.map(a=>Array.isArray(a)?a.join('. '):a).join(' ');
    }

    /* ---------- resposta ---------- */
    wrong(msg){
      const q=this.q; this.tries++; EQ.Audio.bad(); this.wave.burst();
      if(this.tries===1&&this.o.meta.mode!=='challenge')EQ.Store.markReview(q.id,true);
      if(this.teams.length>1){this.turn=(this.turn+1)%this.teams.length;this.showTurn()}
      const give=this.tries>=2?'<button class="btn escuro" data-reveal>Ver a resposta</button>':'';
      this.guide(msg||q.hint||'Try again.',{title:'Not yet.',tone:'erro',button:give});
      const r=this.$('[data-reveal]');if(r)r.addEventListener('click',()=>this.reveal());
      if(q.type==='room')this.$('.quarto').classList.add('nomes');
    }
    right(shown){
      if(this.locked)return; const q=this.q,first=!this.tries&&!shown; this.locked=true;
      this.log.push({q:q.id,c:q.category,first,tries:this.tries+(shown?0:1)});
      if(first&&this.o.meta.mode!=='challenge')EQ.Store.markReview(q.id,false);
      if(this.teams.length&&!shown){this.teams[this.turn].points+=first?2:1;this.showTurn()}
      const p=this.$('.questao'),gap=this.$('.lacuna');p.classList.add('certo');
      if(gap&&(q.type==='choice'||q.type==='write')){gap.textContent=q.answer;gap.classList.add('cheia')}
      if(q.listen){const t=this.$('.transcricao');t.textContent=q.listen;t.hidden=false}
      if(!shown)EQ.Audio.good();
      const n=this.i+1;this.wave.set(n/this.qs.length);this.$('.onda').setAttribute('aria-valuenow',n);
      const w=this.all('.mensagem span'),k=Math.round(w.length*n/this.qs.length);w.forEach((s,i)=>{if(i<k)s.classList.add('lida')});
      this.guide(q.explanation||(shown?'This is the answer.':'Well done.'),{title:shown?'Answer:':first?'Signal clear!':'Got it!',tone:'certo',button:`<button class="btn escuro" data-next>${n<this.qs.length?'Continuar':'Concluir'}</button>`});
      const b=this.$('[data-next]');b.addEventListener('click',()=>this.next());b.focus({preventScroll:true});
      if(EQ.Store.get().settings.voice&&!q.listen&&q.type!=='match'&&q.type!=='order')setTimeout(()=>{if(this.q===q&&this.locked&&!this.dead)this.speak(false)},shown?100:520);
    }
    reveal(){if(this.locked)return;this['show_'+this.q.type](this.q);this.right(true)}
    next(){if(!this.locked||this.dead)return;EQ.Audio.tap();this.i++;if(this.teams.length)this.turn=this.i%this.teams.length;this.render()}
    showTurn(){this.all('.time').forEach((e,i)=>{e.classList.toggle('vez',i===this.turn);if(i===this.turn)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current');e.querySelector('span').textContent=this.teams[i].points})}
    finish(done){
      if(this.dead)return; const m=this.o.meta; this.destroy(); let s=null;
      if(this.log.length&&m.mode!=='practice')s=EQ.Store.addSession(Object.assign({profileId:m.mode==='challenge'?null:EQ.Store.activeProfile()?.id,seconds:(Date.now()-this.t0)/1000,done,total:this.qs.length,answers:this.log},m));
      if(done)this.o.onDone({first:this.log.filter(a=>a.first).length,total:this.qs.length,sessionId:s&&s.id,teams:this.teams});
    }
    onKey(e){
      if(this.dead||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
      const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''); if(typing)return;
      if(this.locked){if(e.key==='ArrowRight'){e.preventDefault();this.next()}return}
      const k=e.key.toLowerCase(),t=this.all('.area [data-k]:not(:disabled)');
      const n=/^[1-9]$/.test(k)?+k:this.q.type==='room'&&/^[a-f]$/.test(k)?k.charCodeAt(0)-96:0;
      if(n){const b=t.find(x=>+x.dataset.k===n);if(b){e.preventDefault();b.click()}return}
      if(k==='l')this.speak(false); else if(k==='p')this.hint(); else if(k==='t')this.$('[data-pt]')?.click(); else if(k==='backspace'){e.preventDefault();this.$('[data-undo]')?.click()}
      else if(k==='enter'&&!e.target.closest('button')){this.$('[data-check]:not(:disabled)')?.click()}
    }

    /* ---------- alternativas ---------- */
    html_choice(q){
      const max=EQ.Store.get().settings.options; let o=shuffle(q.options.filter(x=>x!==q.answer)).slice(0,max-1);o=shuffle([q.answer,...o]);this.st.o=o;
      return `<div class="alternativas ${o.every(x=>x.length<=24)?'curtas':''}">${o.map((x,i)=>`<button class="alt" data-k="${i+1}" lang="en"><i aria-hidden="true">${i+1}</i><span>${esc(x)}</span></button>`).join('')}</div>`;
    }
    bind_choice(q){this.all('.alt').forEach(b=>b.addEventListener('click',()=>{if(this.locked||b.disabled)return;const v=this.st.o[b.dataset.k-1];if(v===q.answer){b.classList.add('sim');this.right()}else{b.disabled=true;b.classList.add('nao');this.wrong()}}))}
    show_choice(q){this.all('.alt').forEach(b=>{if(this.st.o[b.dataset.k-1]===q.answer)b.classList.add('sim')})}

    /* ---------- montar frase ---------- */
    html_sentence(q){
      let b=q.answer.map((w,i)=>({w,i}));do{b=shuffle(b)}while(same(b.map(t=>t.w),q.answer)&&new Set(q.answer).size>1);this.st.b=b;this.st.s=[];this.st.fixed=0;
      return `<div class="linha-frase" lang="en" aria-label="Sua frase"></div><div class="banco" lang="en">${b.map((t,i)=>`<button class="ficha" data-k="${i+1}">${esc(t.w)}</button>`).join('')}</div><div class="confere"><button class="btn escuro" data-check disabled>Conferir</button><button class="btn liso" data-undo disabled>Voltar uma</button></div>`;
    }
    bind_sentence(q){
      this.all('.ficha').forEach((b,i)=>b.addEventListener('click',()=>{if(this.locked||b.disabled)return;EQ.Audio.tap();this.st.s.push(i);this.drawSentence()}));
      this.$('[data-undo]').addEventListener('click',()=>{if(this.locked||this.st.s.length<=this.st.fixed)return;EQ.Audio.tap();this.st.s.pop();this.drawSentence()});
      this.$('[data-check]').addEventListener('click',()=>{
        if(this.locked||this.st.s.length<q.answer.length)return;const w=this.st.s.map(i=>this.st.b[i].w),ok=[q.answer,...(q.accept||[])];
        if(ok.some(a=>same(a,w)))return this.finishSentence(q);
        let n=0;for(const a of ok){let k=0;while(k<w.length&&a[k]===w[k])k++;n=Math.max(n,k)}
        this.st.fixed=n;this.st.s=this.st.s.slice(0,n);this.wrong();this.drawSentence(true); // o começo certo fica; o resto volta
      });
      this.drawSentence();
    }
    drawSentence(shake){
      const L=this.$('.linha-frase'),s=this.st,n=this.q.answer.length;
      L.innerHTML=s.s.map((i,k)=>`<button class="ficha posta ${k<s.fixed?'fixa':''}" data-at="${k}" ${k<s.fixed?'disabled':''} aria-label="${esc(s.b[i].w)}${k<s.fixed?', certa':', tirar da frase'}">${esc(s.b[i].w)}</button>`).join('')+(s.s.length<n?`<span class="cursor"></span>`:'');
      L.classList.remove('treme');if(shake){void L.offsetWidth;L.classList.add('treme')}
      L.querySelectorAll('[data-at]').forEach(b=>b.addEventListener('click',()=>{if(this.locked)return;s.s.splice(+b.dataset.at,1);this.drawSentence()}));
      this.all('.banco .ficha').forEach((b,i)=>b.disabled=s.s.includes(i));
      this.$('[data-check]').disabled=s.s.length<n;this.$('[data-undo]').disabled=s.s.length<=s.fixed;
    }
    finishSentence(q){const L=this.$('.linha-frase');L.innerHTML=`<p class="frase-pronta">${esc(this.st.s.map(i=>this.st.b[i].w).join(' ')+(q.end||'.'))}</p>`;this.$('.banco').remove();this.$('.confere').remove();this.right()}
    show_sentence(q){this.$('.linha-frase').innerHTML=`<p class="frase-pronta">${esc(q.answer.join(' ')+(q.end||'.'))}</p>`;this.$('.banco').remove();this.$('.confere').remove()}

    /* ---------- ligar pares com cabos ---------- */
    html_match(q){
      const n=q.answer.length;let r;do{r=shuffle(q.answer.map((_,i)=>i))}while(n>2&&r.every((x,i)=>x===i));this.st.r=r;this.st.l=new Map();this.st.ok=new Set();this.st.sel=null;
      const b=(t,s,i,k)=>`<button class="pino" data-${s}="${i}" data-k="${k}" lang="en"><i aria-hidden="true">${k}</i><span>${esc(t)}</span></button>`;
      return `<div class="painel"><svg class="cabos" aria-hidden="true"></svg><div>${q.answer.map((a,i)=>b(a[0],'l',i,i+1)).join('')}</div><div>${r.map((x,i)=>b(q.answer[x][1],'r',i,n+i+1)).join('')}</div></div><div class="confere"><button class="btn escuro" data-check disabled>Conferir</button></div>`;
    }
    bind_match(q){
      const s=this.st,right=i=>q.answer[s.r[i]][1];
      const pick=(side,i)=>{
        if(this.locked||(side==='l'&&s.ok.has(i))||(side==='r'&&[...s.ok].some(l=>s.l.get(l)===i)))return;EQ.Audio.tap();
        if(!s.sel||s.sel[0]===side){
          if(side==='l'&&s.l.has(i))s.l.delete(i); if(side==='r')for(const [a,b] of s.l)if(b===i)s.l.delete(a);
          s.sel=s.sel&&s.sel[1]===i&&s.sel[0]===side?null:[side,i];
        }else{const l=side==='l'?i:s.sel[1],r=side==='r'?i:s.sel[1];for(const [a,b] of s.l)if(b===r)s.l.delete(a);s.l.set(l,r);s.sel=null}
        paint();
      };
      const paint=()=>{
        this.all('.pino').forEach(b=>{const L=b.dataset.l!=null,i=+(L?b.dataset.l:b.dataset.r),on=L?s.l.has(i):[...s.l.values()].includes(i);b.classList.toggle('ligado',on);b.classList.toggle('mira',!!s.sel&&s.sel[0]===(L?'l':'r')&&s.sel[1]===i);b.setAttribute('aria-pressed',String(on||b.classList.contains('mira')));
          b.setAttribute('aria-label',(b.querySelector('span').textContent)+(on?', ligado a '+(L?right(s.l.get(i)):q.answer[[...s.l].find(e=>e[1]===i)[0]][0]):''))});
        this.$('[data-check]')&&(this.$('[data-check]').disabled=s.l.size<q.answer.length);this.drawCables();
      };
      this.drawCables=()=>{
        const g=this.$('.cabos');if(!g)return;const R=g.getBoundingClientRect();g.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);
        g.innerHTML=[...s.l].map(([l,r])=>{const a=this.$(`[data-l="${l}"]`).getBoundingClientRect(),b=this.$(`[data-r="${r}"]`).getBoundingClientRect(),x1=a.right-R.left-1,y1=a.top+a.height/2-R.top,x2=b.left-R.left+1,y2=b.top+b.height/2-R.top,d=Math.max(26,(x2-x1)*.5),p=`M${x1} ${y1}C${x1+d} ${y1+12} ${x2-d} ${y2+12} ${x2} ${y2}`;return `<g class="${s.ok.has(l)||this.locked?'ok':''}"><path class="sombra" d="${p}"/><path d="${p}"/><circle cx="${x1}" cy="${y1}" r="5"/><circle cx="${x2}" cy="${y2}" r="5"/></g>`}).join('');
      };
      this.all('[data-l]').forEach(b=>b.addEventListener('click',()=>pick('l',+b.dataset.l)));this.all('[data-r]').forEach(b=>b.addEventListener('click',()=>pick('r',+b.dataset.r)));
      this.$('[data-check]').addEventListener('click',()=>{
        if(this.locked||s.l.size<q.answer.length)return;const bad=[...s.l].filter(([l,r])=>right(r)!==q.answer[l][1]);
        s.l.forEach((r,l)=>{if(right(r)===q.answer[l][1])s.ok.add(l)});
        if(!bad.length){this.$('.confere').remove();this.right();paint();return}
        bad.forEach(([l])=>s.l.delete(l));this.wrong();paint(); // os cabos certos ficam ligados
      });
      this.paintMatch=paint;paint();
    }
    show_match(q){const s=this.st;s.sel=null;s.l.clear();q.answer.forEach((_,i)=>{s.l.set(i,s.r.indexOf(i));s.ok.add(i)});this.$('.confere').remove();this.paintMatch()}

    /* ---------- pôr em ordem ---------- */
    html_order(q){
      let o;do{o=shuffle(q.answer)}while(same(o,q.answer));this.st.o=o;this.st.s=[];this.st.fixed=0;
      return `<ol class="passos" lang="en">${o.map((x,i)=>`<li><button class="passo" data-k="${i+1}"><i></i><span>${esc(x)}</span></button></li>`).join('')}</ol><div class="confere"><button class="btn escuro" data-check disabled>Conferir</button><button class="btn liso" data-undo disabled>Voltar um</button></div>`;
    }
    bind_order(q){
      const s=this.st,b=this.all('.passo'),paint=()=>{b.forEach((e,i)=>{const n=s.s.indexOf(i);e.classList.toggle('posto',n>=0);e.classList.toggle('fixa',n>=0&&n<s.fixed);e.querySelector('i').textContent=n>=0?n+1:'';e.setAttribute('aria-label',(n>=0?(n+1)+'º: ':'Sem número: ')+s.o[i])});const c=this.$('[data-check]');if(c){c.disabled=s.s.length<q.answer.length;this.$('[data-undo]').disabled=s.s.length<=s.fixed}};
      b.forEach((e,i)=>e.addEventListener('click',()=>{if(this.locked)return;const n=s.s.indexOf(i);if(n>=0){if(n<s.fixed)return;s.s=s.s.filter(x=>x!==i)}else s.s.push(i);EQ.Audio.tap();paint()}));
      this.$('[data-undo]').addEventListener('click',()=>{if(this.locked||s.s.length<=s.fixed)return;EQ.Audio.tap();s.s.pop();paint()});
      this.$('[data-check]').addEventListener('click',()=>{
        if(this.locked||s.s.length<q.answer.length)return;let n=0;while(n<q.answer.length&&s.o[s.s[n]]===q.answer[n])n++;
        if(n===q.answer.length){this.sortSteps(q);this.right();return}
        s.fixed=n;s.s=s.s.slice(0,n);this.wrong();paint();
      });
      paint();
    }
    sortSteps(q){
      const ol=this.$('.passos'),li=[...ol.children],y=new Map(li.map(e=>[e,e.getBoundingClientRect().top]));
      li.sort((a,b)=>q.answer.indexOf(this.st.o[a.firstChild.dataset.k-1])-q.answer.indexOf(this.st.o[b.firstChild.dataset.k-1])).forEach((e,i)=>{ol.append(e);const c=e.firstChild;c.classList.add('posto','fixa');c.querySelector('i').textContent=i+1});
      if(EQ.motion())li.forEach(e=>{const d=y.get(e)-e.getBoundingClientRect().top;if(d)e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})});
      this.$('.confere').remove();
    }
    show_order(q){this.sortSteps(q)}

    /* ---------- quarto ---------- */
    html_room(q){
      const t=Object.keys(THINGS).find(k=>new RegExp('\\b'+k+'\\b','i').test(q.prompt))||'lamp';this.st.t=t;
      return `<div class="quarto" style="--obj:${THINGS[t]}%"><img src="assets/arte/quarto.webp" alt="Um quarto com janela, cama, duas cadeiras, sofá, escrivaninha e porta entreaberta" draggable="false" width="1400" height="875">
        ${LABELS.map(([n,x,y])=>`<b class="nome" lang="en" style="left:${x}%;top:${y}%">${n}</b>`).join('')}
        ${ZONES.map((z,i)=>`<button class="lugar" data-k="${i+1}" style="left:${z.x}%;top:${z.y}%" aria-label="${String.fromCharCode(65+i)}: ${z.say}"><i aria-hidden="true">${String.fromCharCode(65+i)}</i></button>`).join('')}</div>
        <div class="objeto" lang="en"><img src="assets/arte/${t}.webp" alt="" draggable="false" width="96" height="96"><span>the ${t}</span></div>`;
    }
    bind_room(q){
      const box=this.$('.quarto'),tok=this.$('.objeto'),spots=this.all('.lugar');
      const put=i=>{if(this.locked||spots[i].disabled)return;const z=ZONES[i];this.placeThing(z);if(z.v===q.answer){spots[i].classList.add('sim');tok.classList.add('usado');this.right()}else{spots[i].disabled=true;const im=this.$('.posto-obj');setTimeout(()=>im&&im.remove(),EQ.motion()?620:900);this.wrong()}};
      spots.forEach((b,i)=>b.addEventListener('click',()=>put(i)));
      tok.addEventListener('pointerdown',e=>{
        if(this.locked||e.button)return;e.preventDefault();tok.setPointerCapture(e.pointerId);const im=tok.querySelector('img'),r=im.getBoundingClientRect(),ghost=im.cloneNode();ghost.className='fantasma';const w=box.clientWidth*THINGS[this.st.t]/100;ghost.style.width=w+'px';document.body.append(ghost);tok.classList.add('pego');let near=-1;
        const move=ev=>{ghost.style.transform=`translate(${ev.clientX-w/2}px,${ev.clientY-w*.62}px)`;const b=box.getBoundingClientRect();let best=box.clientWidth*.11;near=-1;ZONES.forEach((z,i)=>{const d=Math.hypot(ev.clientX-b.left-z.x/100*b.width,ev.clientY-b.top-(z.y/100*b.height-w*.25));if(d<best&&!spots[i].disabled){best=d;near=i}});spots.forEach((s,i)=>s.classList.toggle('perto',i===near))};
        const up=()=>{tok.removeEventListener('pointermove',move);tok.removeEventListener('pointerup',up);tok.removeEventListener('pointercancel',up);ghost.remove();tok.classList.remove('pego');spots.forEach(s=>s.classList.remove('perto'));if(near>=0)put(near)};
        tok.addEventListener('pointermove',move);tok.addEventListener('pointerup',up);tok.addEventListener('pointercancel',up);move(e);
      });
    }
    placeThing(z){this.$('.posto-obj')?.remove();const im=document.createElement('img');im.src='assets/arte/'+this.st.t+'.webp';im.alt='';im.className='posto-obj';im.style.left=z.x+'%';im.style.top=z.y+'%';this.$('.quarto').append(im)}
    show_room(q){const i=ZONES.findIndex(z=>z.v===q.answer);this.placeThing(ZONES[i]);this.all('.lugar')[i].classList.add('sim');this.$('.objeto').classList.add('usado')}

    /* ---------- escrever ---------- */
    html_write(){return `<form class="escrever"><input type="text" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" aria-label="Sua resposta em inglês"><button class="btn escuro" type="submit">Conferir</button></form>`}
    bind_write(q){const f=this.$('.escrever'),i=f.querySelector('input');f.addEventListener('submit',e=>{e.preventDefault();if(this.locked||!i.value.trim())return;if([q.answer,...(q.accept||[])].some(a=>plain(a)===plain(i.value))){i.value=q.answer;i.disabled=true;f.querySelector('button').remove();this.right()}else{this.wrong();i.select()}});setTimeout(()=>i.focus(),60)}
    show_write(q){const i=this.$('.escrever input');i.value=q.answer;i.disabled=true;this.$('.escrever button').remove()}
  }
  EQ.Minigames={Runner,shuffle,ZONES};
})();
