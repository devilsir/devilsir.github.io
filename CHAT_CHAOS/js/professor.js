/* CHAT CHAOS · Modo Professor: criar, editar, duplicar, importar e exportar perguntas.
   Guarda no navegador e, com o server.py aberto, também em teacher-questions.json. Formato igual ao da versão anterior. */
(()=>{
'use strict';
const {$,$$,esc,avisar,MUNDOS}=CC,P=CC.professor,ic=CC.arte.icone;
let atual=null,sujo=false,servidor=false,filaSalvar=Promise.resolve(),gen=0;
/* atual: {id, nucleo} — nucleo é o número da questão do jogo que está sendo editada, ou null */
const paraEditar=q=>({z:q.z,p:q.p,chat:q.chat,g:q.g,op:q.op.map(o=>[...o]),c:q.c,ex:q.ex,nota:q.nota||'',modo:q.modo});
const VAZIA=()=>({z:0,p:'',chat:'',g:'',op:[['',''],['',''],['',''],['','']],c:0,ex:'',nota:'',modo:'Decode the Chat'});
const nota=t=>$('#pNota').textContent=t;

function linhas(){
 const l=P.lista(),troca=new Map(l.filter(m=>m.replaces!==undefined).map(m=>[m.replaces,m]));
 return l.filter(m=>m.replaces===undefined).map(m=>({id:m.id,tipo:'minha',q:CC.questao(m.id)})).reverse().concat([...CC.questoes.keys()].map(i=>({id:'q'+i,tipo:troca.has(i)?'editada':'',q:CC.questao('q'+i)})));
}
function lista(){
 const b=$('#pBusca').value.trim().toLocaleLowerCase('pt-BR'),z=$('#pZona').value;
 const r=linhas().filter(x=>(z===''||z==='m'&&x.tipo||String(x.q.z)===z)&&(!b||[x.q.p,x.q.chat,x.q.g,...x.q.op.flat()].join(' ').toLocaleLowerCase('pt-BR').includes(b)));
 $('#pLista').innerHTML=r.length?r.map(x=>`<button type="button" data-q="${esc(x.id)}" aria-current="${atual?.id===x.id}"><b>${esc(x.q.g||'sem gíria')}</b><span>${esc(x.q.p)}</span><small>${MUNDOS[x.q.z].curto}${x.tipo?` · ${x.tipo==='minha'?'criada por você':'editada por você'}`:''}</small></button>`).join(''):'<p class="vazio">Nenhuma pergunta encontrada.</p>';
}
function formulario(q){
 const nucleo=atual?.nucleo!=null,editada=nucleo&&P.lista().some(m=>m.replaces===atual.nucleo);
 $('#pForm').innerHTML=`<div class="dupla"><label>Mundo<select name="z">${MUNDOS.slice(0,4).map((m,i)=>`<option value="${i}" ${q.z===i?'selected':''}>${m.nome}</option>`).join('')}</select></label><label>Gíria em jogo<input name="g" value="${esc(q.g)}" placeholder="LMK" maxlength="60" list="pGirias"></label></div><datalist id="pGirias">${CC.girias.map(g=>`<option value="${esc(g.t)}">`).join('')}</datalist>
 <label>Pergunta<input name="p" value="${esc(q.p)}" placeholder="O que a pessoa quer dizer?" maxlength="300" required></label>
 <label>Mensagem em inglês<textarea name="chat" rows="2" maxlength="900" placeholder="“LMK if you want to join.”" required>${esc(q.chat)}</textarea><small>Entre aspas vira balão de conversa. Sem aspas, aparece como descrição da cena.</small></label>
 <fieldset class="alternativas"><legend>Alternativas: marque a certa</legend>${q.op.map((o,k)=>`<div><label class="marca"><input type="radio" name="c" value="${k}" ${q.c===k?'checked':''}><i class="o${k}">${'ABCD'[k]}</i><span class="so-leitor">Certa</span></label><input name="en${k}" value="${esc(o[0])}" placeholder="Em inglês" aria-label="Alternativa ${'ABCD'[k]} em inglês" maxlength="400" lang="en"><input name="pt${k}" value="${esc(o[1])}" placeholder="Em português" aria-label="Alternativa ${'ABCD'[k]} em português" maxlength="400"></div>`).join('')}<small>O português só aparece depois da resposta. A ordem é embaralhada a cada partida.</small></fieldset>
 <label>Explicação depois da resposta<textarea name="ex" rows="2" maxlength="900" required>${esc(q.ex)}</textarea></label>
 <footer>${nucleo?(editada?'<button type="button" class="bt mini liso" data-p="restaurar">Restaurar original</button>':''):atual?.id?`<button type="button" class="bt mini liso perigo" data-p="excluir">${ic('lixeira')}Excluir</button>`:''}${atual?.id?`<button type="button" class="bt mini liso" data-p="duplicar">${ic('copia')}Duplicar</button>`:''}<button type="submit" class="bt forte">Salvar pergunta</button></footer>`;
 $('#pForm').dataset.modo=q.modo||'Decode the Chat';$('#pForm').dataset.nota=q.nota||'';sujo=false;
}
const aviseSujo=async()=>!sujo||await CC.confirmar({titulo:'Descartar o que você escreveu?',texto:'Esta pergunta tem alterações que não foram salvas.',sim:'Descartar',nao:'Continuar editando'});
async function escolher(id){if(!await aviseSujo())return;const q=id&&CC.questao(id);atual=q?{id,nucleo:/^q\d+$/.test(id)?+id.slice(1):null}:{id:null,nucleo:null};formulario(q?paraEditar(q):VAZIA());lista();if(!q)$('#pForm [name=p]').focus()}
function ler(){
 const f=new FormData($('#pForm')),v=k=>String(f.get(k)||'').trim();
 return {chapter:+v('z'),mode:$('#pForm').dataset.modo,prompt:v('p'),chat:v('chat'),slang:v('g'),answers:[0,1,2,3].map(k=>`EN: ${v('en'+k)} || PT: ${v('pt'+k)}`),correct:+v('c'),explain:v('ex'),contextPt:$('#pForm').dataset.nota||'',_en:[0,1,2,3].map(k=>v('en'+k)),_pt:[0,1,2,3].map(k=>v('pt'+k))};
}
function salvar(){
 const {_en,_pt,...q}=ler();let falta='';
 if(!q.prompt)falta='p';else if(!q.chat)falta='chat';else if(_en.some(x=>!x))falta='en'+_en.findIndex(x=>!x);else if(_pt.some(x=>!x))falta='pt'+_pt.findIndex(x=>!x);else if(!q.explain)falta='ex';
 if(falta){avisar('Falta preencher este campo.');$(`#pForm [name=${falta}]`).focus();return}
 if(new Set(_en.map(x=>x.toLowerCase())).size<4){avisar('Há duas alternativas iguais em inglês.');return}
 const l=[...P.lista()];
 if(atual.nucleo!=null){q.id=`override_${atual.nucleo}`;q.replaces=atual.nucleo;const k=l.findIndex(m=>m.replaces===atual.nucleo);k>=0?l[k]=q:l.push(q)}
 else{q.id=atual.id||`custom_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;const k=l.findIndex(m=>m.id===q.id);k>=0?l[k]=q:l.push(q);atual={id:q.id,nucleo:null}}
 gravar(l);sujo=false;formulario(paraEditar(CC.questao(atual.id)));lista();CC.tocar('certo');avisar('Pergunta salva. Já vale na próxima partida.');
}
function gravar(l){gen++;if(!P.trocar(l)){nota('O navegador não deixou guardar. Use Exportar para não perder.');return}if(servidor)mandar();else nota(`Guardado neste navegador (${P.lista().length}). Use Exportar para levar a outro computador.`)}
function mandar(){
 const minha=gen,corpo=JSON.stringify({questions:P.lista()});nota('Salvando em teacher-questions.json…');
 filaSalvar=filaSalvar.catch(()=>{}).then(async()=>{const r=await fetch('/api/questions',{method:'POST',headers:{'Content-Type':'application/json'},body:corpo});if(!r.ok)throw 0;if(minha===gen)nota('Guardado neste navegador e em teacher-questions.json.')}).catch(()=>nota('O servidor não respondeu: a cópia ficou só neste navegador. Use Exportar para garantir.'));
}
/* junta o arquivo do servidor com o que já existe aqui, em vez de um apagar o outro */
async function sincronizar(){
 if(location.protocol!=='http:'){nota(`Suas perguntas ficam neste navegador (${P.lista().length}).`);return}
 try{const r=await fetch('/api/questions',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();if(!Array.isArray(d.questions))throw 0;servidor=true;
  const la=P.normalizar(d.questions),ids=new Set(la.map(q=>q.id)),so=P.lista().filter(q=>!ids.has(q.id));P.trocar([...la,...so]);
  if(so.length){gen++;mandar()}else nota(`${P.lista().length} perguntas suas, guardadas em teacher-questions.json.`);if(CC.telaAtual()==='professor')lista()}
 catch{nota(`Suas perguntas ficam neste navegador (${P.lista().length}).`)}
}
async function importar(arq){
 try{const d=JSON.parse(await arq.text()),novas=P.normalizar(Array.isArray(d)?d:d.questions);if(!novas.length)throw 0;
  const ids=new Set(novas.map(q=>q.id)),tr=new Set(novas.map(q=>q.replaces).filter(x=>x!==undefined)),fica=P.lista().filter(q=>!ids.has(q.id)&&!(q.replaces!==undefined&&tr.has(q.replaces))),trocadas=P.lista().length-fica.length;
  if(trocadas&&!await CC.confirmar({titulo:`Importar ${novas.length} perguntas?`,texto:`${trocadas} das suas têm o mesmo código e serão trocadas pelas do arquivo. As outras continuam.`,sim:'Importar'}))return;
  gravar([...fica,...novas]);lista();avisar(`${novas.length} perguntas importadas.`)}
 catch{avisar('Este arquivo não é uma exportação de perguntas do CHAT CHAOS.')}
}
const ACAO={
 async excluir(){if(!await CC.confirmar({titulo:'Excluir esta pergunta?',texto:'Ela sai do jogo e do arquivo. Não dá para desfazer.',sim:'Excluir'}))return;gravar(P.lista().filter(q=>q.id!==atual.id));sujo=false;escolher(null);avisar('Pergunta excluída.')},
 async restaurar(){if(!await CC.confirmar({titulo:'Voltar à versão original?',texto:'Sua edição desta pergunta será apagada.',sim:'Restaurar'}))return;gravar(P.lista().filter(q=>q.replaces!==atual.nucleo));sujo=false;escolher(atual.id)},
 duplicar(){const {_en,_pt,...q}=ler();q.id=`custom_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;q.prompt+=' (cópia)';gravar([...P.lista(),q]);sujo=false;escolher(q.id);avisar('Cópia criada.')}
};
$('#pForm').addEventListener('submit',e=>{e.preventDefault();salvar()});
$('#pForm').addEventListener('input',()=>sujo=true);
$('#pForm').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)ACAO[b.dataset.p]()});
$('#pLista').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)escolher(b.dataset.q)});
$('#pBusca').addEventListener('input',lista);$('#pZona').addEventListener('change',lista);
$('#pNova').innerHTML=ic('mais')+'Nova';$('#pNova').onclick=()=>escolher(null);
$('#pBaixar').innerHTML=ic('baixar')+'Exportar';$('#pBaixar').onclick=()=>{if(!P.lista().length){avisar('Você ainda não criou nem editou perguntas.');return}CC.baixar('chat-chaos-perguntas.json',JSON.stringify(P.lista(),null,2),'application/json')};
$('#pSubir').insertAdjacentHTML('afterbegin',ic('subir')+'Importar');$('#pArquivo').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importar(f)};
addEventListener('beforeunload',e=>{if(sujo&&CC.telaAtual()==='professor')e.preventDefault()});
CC.telaProfessor={sincronizar,abrir(){if(!atual){atual={id:'q0',nucleo:0};formulario(paraEditar(CC.questao('q0')))}lista();CC.ir('professor',0)},podeSair:aviseSujo};
})();
