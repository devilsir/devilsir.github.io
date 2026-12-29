/* Cadastro do professor.
   O site não tem servidor: os cadastros ficam neste navegador (localStorage) e a senha
   é guardada só como PBKDF2-SHA256 com sal. Isso protege contra uso indevido em sala,
   mas não substitui um login de servidor. */
(function(){
'use strict';
const CHAVE='qc1_professores_v1',SESSAO='qc1_professor_sessao',SENHA_ANTIGA='qc1_teacher_skip_password_sha256_v1';
const ITERACOES=150000,MIN_SENHA=6;
const MATERIAS=['Química','Biologia','Inglês','Outra'];
/* Cadastro que já vem pronto; só o hash é público. */
const INICIAL={id:'inicial',nome:'Professor(a)',usuario:'professor',materias:[],
  sal:'5b01357cb223116ce8c93249e8e64500',hash:'c1e080696c09300c87d3f5563210de845d937f0ac994d373ff1e98771814b278'};
let ui=null;

/* ---------- Dados ---------- */
function lista(){
  try{
    const v=JSON.parse(localStorage.getItem(CHAVE));
    if(Array.isArray(v)){
      const ok=v.filter(p=>p&&p.id&&p.usuario&&/^[a-f0-9]{32}$/.test(p.sal)&&/^[a-f0-9]{64}$/.test(p.hash));
      if(ok.length)return ok;
    }
  }catch(_){}
  return[{...INICIAL}];
}
function gravar(v){try{localStorage.setItem(CHAVE,JSON.stringify(v));return true}catch(_){return false}}
const limpaUsuario=v=>String(v||'').trim().toLowerCase().normalize('NFC');
const limpaSenha=v=>String(v||'').trim().normalize('NFC');
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const deHex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
function exigirCripto(){if(!globalThis.crypto?.subtle)throw new Error('Criptografia indisponível: abra o site por https.')}
async function derivar(senha,sal){
  exigirCripto();
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(limpaSenha(senha)),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:deHex(sal),iterations:ITERACOES},k,256));
}
async function novaSenha(senha){
  const sal=hex(crypto.getRandomValues(new Uint8Array(16)));
  return{sal,hash:await derivar(senha,sal)};
}
async function confere(p,senha){
  if(!limpaSenha(senha))return false;
  if(await derivar(senha,p.sal)===p.hash)return true;
  // Quem já tinha trocado a senha na versão anterior continua entrando com ela.
  if(p.id!=='inicial')return false;
  let antiga='';try{antiga=localStorage.getItem(SENHA_ANTIGA)||''}catch(_){}
  if(!/^[a-f0-9]{64}$/.test(antiga))return false;
  return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(limpaSenha(senha))))===antiga;
}
/* Senha de qualquer professor cadastrado neste navegador. */
async function senhaValida(senha){
  for(const p of lista())if(await confere(p,senha))return true;
  return false;
}
function atual(){
  let id='';try{id=sessionStorage.getItem(SESSAO)||''}catch(_){}
  return id?lista().find(p=>p.id===id)||null:null;
}
function abrirSessao(id){try{sessionStorage.setItem(SESSAO,id)}catch(_){}ui.mudou()}
function sair(){try{sessionStorage.removeItem(SESSAO)}catch(_){}ui.mudou()}

/* ---------- Telas ---------- */
const campo=(id,rotulo,extra='')=>`<label class="profCampo" for="${id}"><span>${rotulo}</span><input id="${id}" name="${id}" class="profInput" maxlength="64" ${extra}></label>`;
function tela(titulo,texto,corpo,botoes,altura){
  const painel=ui.popup(`<form class="profCard" novalidate><h2>${titulo}</h2>${texto?`<p>${texto}</p>`:''}<div class="profCorpo">${corpo}</div><div class="profErro" role="alert"></div><div class="profBotoes">${botoes}</div></form>`,680,altura,'fundotransparente.png');
  const form=painel.querySelector('form'),erro=form.querySelector('.profErro');
  form.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();ui.closePopup()}});
  form.querySelectorAll('[data-fechar]').forEach(b=>b.onclick=()=>ui.closePopup());
  return{
    form,v:id=>form.querySelector('#'+id)?.value||'',
    falha:(t,id)=>{erro.textContent=t;if(id)form.querySelector('#'+id)?.focus()},
    aoEnviar(fn){
      form.onsubmit=async e=>{
        e.preventDefault();
        const b=form.querySelector('[type=submit]');
        if(b.disabled)return;
        b.disabled=true;erro.textContent='';
        try{await fn()}catch(x){if(form.isConnected)erro.textContent=x?.message||'Não foi possível concluir neste navegador.'}
        finally{b.disabled=false}
      };
    }
  };
}
const BT=(texto,tipo,extra='')=>`<button class="profBt ${tipo}" ${extra}>${texto}</button>`;
const FECHAR=BT('Cancelar','sec','type="button" data-fechar');

function entrar(depois){
  const t=tela('Área do professor',depois?'Esta parte é só para professores. Entre para continuar.':'Entre para criar e editar perguntas, montar predefinições e cuidar do histórico.',
    campo('profUsuario','Usuário','autocomplete="username" autocapitalize="none" spellcheck="false"')+campo('profSenha','Senha','type="password" autocomplete="current-password"'),
    BT('Entrar','pri','type="submit"')+BT('Criar cadastro','sec','type="button" id="profCriar"')+FECHAR,400);
  t.form.querySelector('#profCriar').onclick=()=>cadastrar(depois);
  t.aoEnviar(async()=>{
    const p=lista().find(p=>p.usuario===limpaUsuario(t.v('profUsuario')));
    const ok=p&&await confere(p,t.v('profSenha'));
    if(!t.form.isConnected)return;
    if(!ok){t.falha('Usuário ou senha incorretos.','profSenha');return}
    abrirSessao(p.id);ui.closePopup();ui.toast(`Olá, ${p.nome}!`);
    if(depois)depois();
  });
  t.form.querySelector('#profUsuario').focus();
}
const chips=marcadas=>`<fieldset class="profChips"><legend>Matérias</legend>${MATERIAS.map(m=>`<label><input type="checkbox" value="${m}" ${marcadas.includes(m)?'checked':''}><span>${m}</span></label>`).join('')}</fieldset>`;
function lerDados(t,id){
  const nome=t.v('profNome').trim(),usuario=limpaUsuario(t.v('profUsuario'));
  if(nome.length<2){t.falha('Digite o seu nome.','profNome');return null}
  if(!/^[\p{L}\p{N}._@-]{3,64}$/u.test(usuario)){t.falha('O usuário precisa ter 3 letras ou mais, sem espaços.','profUsuario');return null}
  if(lista().some(p=>p.usuario===usuario&&p.id!==id)){t.falha('Já existe um professor com esse usuário.','profUsuario');return null}
  return{nome,usuario,materias:[...t.form.querySelectorAll('.profChips input:checked')].map(i=>i.value)};
}
function lerSenhaNova(t){
  const s=limpaSenha(t.v('profNova'));
  if(s.length<MIN_SENHA){t.falha(`A senha precisa ter ao menos ${MIN_SENHA} caracteres.`,'profNova');return null}
  if(s!==limpaSenha(t.v('profRepete'))){t.falha('As duas senhas não são iguais.','profRepete');return null}
  return s;
}
const SENHAS=`<div class="profDupla">${campo('profNova','Crie uma senha','type="password" autocomplete="new-password"')}${campo('profRepete','Repita a senha','type="password" autocomplete="new-password"')}</div>`;
function cadastrar(depois){
  const logado=atual();
  const t=tela('Cadastro de professor','O cadastro fica salvo neste navegador.',
    `<div class="profDupla">${campo('profNome','Nome','autocomplete="name"')}${campo('profUsuario','Usuário','autocomplete="username" autocapitalize="none" spellcheck="false"')}</div>${chips([])}${SENHAS}`+
    (logado?'':campo('profAutoriza','Senha de autorização','type="password" autocomplete="off" placeholder="a de um professor já cadastrado"')),
    BT('Cadastrar','pri','type="submit"')+FECHAR,logado?510:595);
  t.aoEnviar(async()=>{
    const dados=lerDados(t,null);if(!dados)return;
    const senha=lerSenhaNova(t);if(!senha)return;
    if(!logado&&!await senhaValida(t.v('profAutoriza'))){t.falha('Senha de autorização incorreta. Ela impede que alunos se cadastrem.','profAutoriza');return}
    const novo={id:'p'+Date.now(),...dados,...await novaSenha(senha),criado:Date.now()};
    if(!t.form.isConnected)return;
    if(!gravar([...lista(),novo])){t.falha('Não há espaço neste navegador para salvar.');return}
    ui.closePopup();
    if(logado){ui.toast('Professor cadastrado.');painel();return}
    abrirSessao(novo.id);ui.toast(`Cadastro pronto. Olá, ${novo.nome}!`);
    if(depois)depois();
  });
  t.form.querySelector('#profNome').focus();
}
function alterar(id,mudancas){return gravar(lista().map(p=>p.id===id?{...p,...mudancas}:p))}
function editar(){
  const p=atual();if(!p)return entrar();
  const e=ui.esc;
  const t=tela('Meus dados','',`${campo('profNome','Nome',`autocomplete="name" value="${e(p.nome)}"`)}${campo('profUsuario','Usuário',`autocomplete="username" autocapitalize="none" spellcheck="false" value="${e(p.usuario)}"`)}${chips(p.materias||[])}`,
    BT('Salvar','pri','type="submit"')+FECHAR,460);
  t.aoEnviar(async()=>{
    const dados=lerDados(t,p.id);if(!dados)return;
    if(!alterar(p.id,dados)){t.falha('Não há espaço neste navegador para salvar.');return}
    ui.closePopup();ui.mudou();ui.toast('Dados salvos.');
  });
}
function trocarSenha(){
  const p=atual();if(!p)return entrar();
  const t=tela('Trocar senha','',campo('profAtual','Senha atual','type="password" autocomplete="current-password"')+SENHAS,BT('Salvar senha','pri','type="submit"')+FECHAR,400);
  t.aoEnviar(async()=>{
    const senha=lerSenhaNova(t);if(!senha)return;
    if(!await confere(p,t.v('profAtual'))){t.falha('A senha atual está incorreta.','profAtual');return}
    const nova=await novaSenha(senha);
    if(!t.form.isConnected)return;
    if(!alterar(p.id,nova)){t.falha('Não há espaço neste navegador para salvar.');return}
    if(p.id==='inicial')try{localStorage.removeItem(SENHA_ANTIGA)}catch(_){}
    ui.closePopup();ui.toast('Senha trocada.');
  });
  t.form.querySelector('#profAtual').focus();
}
function remover(alvo){
  const t=tela('Remover cadastro?',`${ui.esc(alvo.nome)} não poderá mais entrar neste navegador. As perguntas continuam salvas.`,'',BT('Remover','perigo','type="submit"')+FECHAR,280);
  t.aoEnviar(async()=>{gravar(lista().filter(p=>p.id!==alvo.id));ui.closePopup();ui.toast('Cadastro removido.');painel()});
}
function painel(){
  const p=atual();if(!p)return entrar();
  const e=ui.esc,outros=lista().filter(x=>x.id!==p.id);
  const t=tela(`Olá, ${e(p.nome)}`,`Usuário: <b>${e(p.usuario)}</b>${p.materias?.length?` · ${e(p.materias.join(', '))}`:''}`,
    `<div class="profAcoes">${BT('Meus dados','sec','type="button" data-a="editar"')}${BT('Trocar senha','sec','type="button" data-a="senha"')}${BT('Cadastrar outro professor','sec','type="button" data-a="novo"')}</div>`+
    (outros.length?`<div class="profOutros"><span>Outros professores neste navegador</span>${outros.map(o=>`<div><b>${e(o.nome)}</b><i>${e(o.usuario)}</i><button type="button" data-remover="${e(o.id)}">Remover</button></div>`).join('')}</div>`:''),
    BT('Fechar','pri','type="submit"')+BT('Sair da conta','sec','type="button" data-a="sair"'),outros.length?500:360);
  t.aoEnviar(async()=>ui.closePopup());
  const acoes={editar,senha:trocarSenha,novo:()=>cadastrar(),sair:()=>{sair();ui.closePopup();ui.toast('Você saiu da conta.')}};
  t.form.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>acoes[b.dataset.a]());
  t.form.querySelectorAll('[data-remover]').forEach(b=>b.onclick=()=>{const o=outros.find(x=>x.id===b.dataset.remover);if(o)remover(o)});
}
window.ROLETA_PROFESSOR={
  iniciar(api){ui=api},
  atual,senhaValida,
  abrir:()=>atual()?painel():entrar(),
  /* Executa a ação se houver professor na sessão; senão, pede o login antes. */
  exigir(acao){atual()?acao():entrar(acao)}
};
})();
