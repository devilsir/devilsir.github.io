/* Conta do professor.
   Ferramenta aberta: não existe conta nem senha pronta e nenhuma tela é bloqueada.
   Quem quiser cria a própria conta em Configurações; a senha serve para anular perguntas.
   O site não tem servidor: os cadastros ficam neste navegador (localStorage) e a senha
   é guardada só como PBKDF2-SHA256 com sal. Isso protege contra uso indevido em sala,
   mas não substitui um login de servidor. */
(function(){
'use strict';
const CHAVE='qc1_professores_v1',SESSAO='qc1_professor_sessao',TUTORIAL='qc1_tutorial_professor_v1';
const ITERACOES=150000,MIN_SENHA=6;
const MATERIAS=['Química','Biologia','Inglês','Outra'];
let ui=null;

/* ---------- Dados ---------- */
function lista(){
  try{
    const v=JSON.parse(localStorage.getItem(CHAVE));
    if(Array.isArray(v)){
      return v.filter(p=>p&&p.id&&p.id!=='inicial'&&p.usuario&&/^[a-f0-9]{32}$/.test(p.sal)&&/^[a-f0-9]{64}$/.test(p.hash));
    }
  }catch(_){}
  return[];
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
  return await derivar(senha,p.sal)===p.hash;
}
/* Senha do professor que está conduzindo a partida; sem ele, a de qualquer conta deste navegador. */
async function senhaValida(senha,id){
  const dono=lista().filter(p=>p.id===id);
  for(const p of dono.length?dono:lista())if(await confere(p,senha))return true;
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

function entrar(){
  if(!lista().length)return cadastrar();
  const t=tela('Conta do professor','Entre na sua conta ou crie uma nova.',
    campo('profUsuario','Usuário','autocomplete="username" autocapitalize="none" spellcheck="false"')+campo('profSenha','Senha','type="password" autocomplete="current-password"'),
    BT('Entrar','pri','type="submit"')+BT('Criar conta','sec','type="button" id="profCriar"')+FECHAR,400);
  t.form.querySelector('#profCriar').onclick=()=>cadastrar();
  t.aoEnviar(async()=>{
    const p=lista().find(p=>p.usuario===limpaUsuario(t.v('profUsuario')));
    const ok=p&&await confere(p,t.v('profSenha'));
    if(!t.form.isConnected)return;
    if(!ok){t.falha('Usuário ou senha incorretos.','profSenha');return}
    abrirSessao(p.id);ui.closePopup();ui.toast(`Olá, ${p.nome}!`);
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
function cadastrar(){
  const logado=atual();
  const t=tela('Criar conta de professor','Com a sua senha, só você anula perguntas durante o jogo. A conta fica salva neste navegador.',
    `<div class="profDupla">${campo('profNome','Nome','autocomplete="name"')}${campo('profUsuario','Usuário','autocomplete="username" autocapitalize="none" spellcheck="false"')}</div>${chips([])}${SENHAS}`,
    BT('Criar conta','pri','type="submit"')+FECHAR,530);
  t.aoEnviar(async()=>{
    const dados=lerDados(t,null);if(!dados)return;
    const senha=lerSenhaNova(t);if(!senha)return;
    const novo={id:'p'+Date.now(),...dados,...await novaSenha(senha),criado:Date.now()};
    if(!t.form.isConnected)return;
    if(!gravar([...lista(),novo])){t.falha('Não há espaço neste navegador para salvar.');return}
    ui.closePopup();
    if(logado){ui.toast('Conta criada.');painel();return}
    abrirSessao(novo.id);ui.toast(`Conta criada. Olá, ${novo.nome}!`);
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
    ui.closePopup();ui.toast('Senha trocada.');
  });
  t.form.querySelector('#profAtual').focus();
}
function remover(){
  const p=atual();if(!p)return entrar();
  const t=tela('Remover sua conta?','Você não poderá mais entrar neste navegador. As perguntas e o histórico continuam salvos.','',BT('Remover','perigo','type="submit"')+FECHAR,280);
  t.aoEnviar(async()=>{gravar(lista().filter(x=>x.id!==p.id));ui.closePopup();sair();ui.toast('Conta removida.')});
}
function painel(){
  const p=atual();if(!p)return entrar();
  const e=ui.esc;
  const t=tela(`Olá, ${e(p.nome)}`,`Usuário: <b>${e(p.usuario)}</b>${p.materias?.length?` · ${e(p.materias.join(', '))}`:''}`,
    `<div class="profAcoes">${BT('Meus dados','sec','type="button" data-a="editar"')}${BT('Trocar senha','sec','type="button" data-a="senha"')}${BT('Criar outra conta','sec','type="button" data-a="novo"')+BT('Remover minha conta','sec','type="button" data-a="remover"')}</div>`,
    BT('Fechar','pri','type="submit"')+BT('Sair da conta','sec','type="button" data-a="sair"'),380);
  t.aoEnviar(async()=>ui.closePopup());
  const acoes={editar,senha:trocarSenha,novo:()=>cadastrar(),remover,sair:()=>{sair();ui.closePopup();ui.toast('Você saiu da conta.')}};
  t.form.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>acoes[b.dataset.a]());
}
/* ---------- Tutorial da primeira visita a Configurações ---------- */
const PASSOS=[
  {titulo:'Boas-vindas, professor(a)!',
   corpo:`<div class="tutCena"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle cx="46" cy="60" r="15"/><path d="M61 60h34M84 60v12M95 60v9"/></svg></div>
     <p>Nesta tela você pode criar uma conta com uma senha escolhida por você.</p><p>É opcional: o jogo inteiro funciona sem conta.</p>`},
  {titulo:'Para que serve a senha',
   corpo:`<div class="tutCena"><div class="tutBarra">Tempo restante: 42s <span>&gt;&gt;&gt;&gt;</span></div></div>
     <p>Durante o jogo, o botão <b>&gt;&gt;&gt;&gt;</b> anula a pergunta: nenhum ponto muda e a equipe gira de novo. É útil quando o assunto ainda não foi dado em aula.</p><p>Sem conta, qualquer pessoa pode anular. Com a sua conta, o jogo pede a senha.</p>`},
  {titulo:'Crie a sua conta',
   corpo:`<ol class="tutLista"><li>Escolha um nome, um usuário e uma senha.</li><li>Entre na conta antes de iniciar a partida: assim, só a sua senha anula perguntas.</li><li>Guarde bem a senha. A conta fica só neste navegador e a senha não pode ser recuperada; se esquecer, crie outra conta.</li></ol>`}
];
function tutorial(n=0){
  const passo=PASSOS[n],fim=n===PASSOS.length-1;
  const t=tela(passo.titulo,'',`<div class="tutPasso">${passo.corpo}</div><div class="tutPontos" role="img" aria-label="Passo ${n+1} de ${PASSOS.length}">${PASSOS.map((_,i)=>`<i class="${i===n?'on':''}"></i>`).join('')}</div>`,
    (n?BT('Voltar','sec','type="button" id="tutVoltar"'):'')+BT(fim?'Agora não':'Pular','sec','type="button" data-fechar')+BT(fim?'Criar minha conta':'Próximo','pri','type="submit"'),535);
  t.form.querySelector('#tutVoltar')?.addEventListener('click',()=>tutorial(n-1));
  t.form.querySelectorAll('[data-fechar]').forEach(b=>b.onclick=()=>{ui.closePopup();ui.toast('Quando quiser, use o botão “Criar conta de professor”.')});
  t.aoEnviar(async()=>fim?cadastrar():tutorial(n+1));
  t.form.querySelector('[type=submit]').focus();
}
/* Aparece uma vez por navegador, e só para quem ainda não tem conta. */
function primeiraVisita(){
  try{
    if(lista().length||localStorage.getItem(TUTORIAL))return;
    localStorage.setItem(TUTORIAL,'1');
  }catch(_){return}
  tutorial();
}
window.ROLETA_PROFESSOR={
  iniciar(api){ui=api},
  atual,senhaValida,primeiraVisita,
  existe:()=>lista().length>0,
  abrir:()=>atual()?painel():entrar()
};
})();
