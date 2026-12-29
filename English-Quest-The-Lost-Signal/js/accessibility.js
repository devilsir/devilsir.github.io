/* Janelas (dialog) e ajustes de leitura, som e ajuda. */
(function(){
  window.EQ=window.EQ||{};
  const esc=EQ.esc, icon=EQ.icon;

  /** Abre uma janela. o: {title, html, wide, mount(el, close), onClose()} */
  function open(o){
    const d=document.createElement('dialog'); d.className='janela'+(o.wide?' larga':''); d.setAttribute('aria-labelledby','janela-titulo');
    d.innerHTML=`<div class="janela-topo"><h2 id="janela-titulo">${esc(o.title)}</h2><button class="ico" data-close aria-label="Fechar">${icon('close')}</button></div><div class="janela-corpo">${o.html}</div>`;
    const back=document.activeElement; let closed=false;
    const close=()=>{if(closed)return;closed=true;if(d.open)d.close();d.remove();if(back&&back.isConnected)back.focus({preventScroll:true});if(o.onClose)o.onClose()};
    d.addEventListener('close',close); d.addEventListener('click',e=>{if(e.target===d)close()}); // toque fora fecha
    d.querySelector('[data-close]').addEventListener('click',close);
    document.body.append(d); d.showModal(); if(o.mount)o.mount(d,close); return close;
  }
  /** Pergunta com sim/não. */
  const confirm=(title,text,yes)=>new Promise(ok=>{let r=false;open({title,html:`<p>${esc(text)}</p><div class="linha-botoes"><button class="btn escuro" data-yes>${esc(yes)}</button><button class="btn liso" data-no>Cancelar</button></div>`,mount(d,close){d.querySelector('[data-yes]').addEventListener('click',()=>{r=true;close()});d.querySelector('[data-no]').addEventListener('click',close)},onClose:()=>ok(r)})});
  const ask=(title,label,value)=>new Promise(ok=>{let r=null;open({title,html:`<form class="campos"><label class="campo">${esc(label)}<input type="text" maxlength="24" value="${esc(value||'')}" required></label><button class="btn escuro">Salvar</button></form>`,mount(d,close){const i=d.querySelector('input');i.select();d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();r=i.value.trim();if(r)close()})},onClose:()=>ok(r)})});
  EQ.Dialog={open,confirm,ask};

  function apply(){
    const s=EQ.Store.get().settings,h=document.documentElement;
    h.style.setProperty('--escala',s.size); h.classList.toggle('contraste',s.contrast); h.classList.toggle('leitura',s.readable);
    h.classList.toggle('parado',!EQ.motion());
  }
  function set(k,v){EQ.Store.update(d=>{d.settings[k]=v});apply();EQ.Audio.refresh()}

  function settings(){
    const s=EQ.Store.get().settings;
    const sw=(k,label,on,note)=>`<label class="chave"><span>${label}${note?`<small>${note}</small>`:''}</span><input type="checkbox" role="switch" data-set="${k}" ${on?'checked':''}><i aria-hidden="true"></i></label>`;
    const seg=(k,label,opts,cur)=>`<fieldset class="seg"><legend>${label}</legend>${opts.map(([v,t])=>`<label><input type="radio" name="${k}" value="${v}" data-set="${k}" ${String(cur)===String(v)?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>`;
    open({title:'Ajustes',html:`<div class="ajustes">
      <section><h3>Som</h3>${sw('voice','Voz automática',s.voice,'Lê diálogos e respostas em inglês')}${sw('sound','Efeitos',s.sound)}${sw('music','Música',s.music)}
        <label class="campo volume">Volume<input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-set="volume"></label></section>
      <section><h3>Leitura</h3>${seg('size','Tamanho',[[1,'Normal'],[1.15,'Grande'],[1.35,'Projetor']],s.size)}${sw('motion','Animações',EQ.motion())}${sw('contrast','Alto contraste',s.contrast)}${sw('readable','Letra mais fácil de ler',s.readable)}</section>
      <section><h3>Ajuda nas questões</h3>${sw('translate','Mostrar sempre a tradução',s.translate)}${seg('options','Alternativas',[[4,'Quatro'],[3,'Três'],[2,'Duas']],s.options)}</section></div>
      <p class="nota">Pelo teclado: números escolhem, Enter confere, L ouve, P mostra a pista e T traduz.</p>`,
      mount(d){d.querySelectorAll('[data-set]').forEach(e=>e.addEventListener(e.type==='range'?'input':'change',()=>{const k=e.dataset.set;let v=e.type==='checkbox'?e.checked:+e.value;if(k==='motion')v=v?'on':'off';set(k,v);if(e.type==='checkbox'||e.type==='radio')EQ.Audio.tap()}))},
      onClose(){EQ.App.refresh()}});
  }
  EQ.Accessibility={apply,set,settings};
})();
