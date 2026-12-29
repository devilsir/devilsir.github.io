/* CHAT CHAOS · telas: início, montagem, mapa, pergunta, resultado, pausa, opções e guia. */
(()=>{
'use strict';
const {$,$$,esc,op,salvarOpcoes,segmento,avisar,abrir,fechar,ir,MUNDOS,partida:X}=CC,A=CC.arte,ic=A.icone;
const J=()=>X.J,R=()=>X.R;
const heroiDe=id=>A.HEROIS.find(h=>h.id===id);
const mil=n=>n.toLocaleString('pt-BR');

/* ============================== início ============================== */
function inicio(){
 $('#iLogo').innerHTML=A.logo();const s=X.salva(),onde=s&&(s.mundo===X.RAPIDA?`aula rápida, pergunta ${Math.min(s.i+1,s.fila.length)} de ${s.fila.length}`:s.mundo===X.MUNDO_CHEFE?'batalha final':s.mundo>=0?`${MUNDOS[s.mundo].nome}, pergunta ${Math.min(s.i+1,s.fila.length)}`:`mapa, ${s.feitos.filter(Boolean).length} de 4 mundos`);
 $('#iAcoes').innerHTML=(s?`<button type="button" class="bt forte grande" data-faz="continuar">Continuar partida<small>${esc(onde)}</small></button><button type="button" class="bt papel grande" data-faz="campanha">Nova campanha<small>4 mundos e o chefão</small></button>`:`<button type="button" class="bt forte grande" data-faz="campanha">Jogar campanha<small>4 mundos e o chefão</small></button>`)+`<button type="button" class="bt papel grande" data-faz="rapida">Aula rápida<small>perguntas misturadas</small></button>`;
 const rot={estudo:['cartas',`Cartas e dicionário`],professor:['lapis','Perguntas da turma'],guia:['ajuda','Como jogar'],opcoes:['ajuste','Opções']};
 $$('.atalhos button').forEach(b=>{const [i,t]=rot[b.dataset.ir];b.innerHTML=ic(i)+t});
 $('#iElenco').innerHTML=`<div class="monstro">${A.boomer(1)}</div><div class="turma">${['byte','pixel','ghost','nova','glitch','raccoon'].map((h,i)=>`<div style="--i:${i}">${A.heroi(h,['normal','feliz','normal','pensa','feliz','normal'][i])}</div>`).join('')}</div>`;
 ir('inicio',0);
}
let modo='campanha';
async function abrirMontagem(m){
 if(X.salva()&&!await CC.confirmar({titulo:'Começar uma partida nova?',texto:'A partida guardada será apagada quando a nova começar.',sim:'Começar outra',nao:'Voltar'}))return;
 modo=m;montar();ir('montar',m==='campanha'?0:1);
}
function continuar(){if(!X.retomar())return inicio();const j=J();if(j.mundo<0)mapa();else if(j.resposta!=='turnos')CC.sala.lobby(()=>X.mostrar());else X.mostrar()}

/* ============================== montar ============================== */
function montar(){
 $('#mQtd').innerHTML=segmento('equipes',[1,2,3,4].map(n=>[n,n===1?'Sozinho':n+' equipes']),op.equipes,'Quantas equipes');
 $('#mEquipes').innerHTML=Array.from({length:op.equipes},(_,i)=>{const h=heroiDe(op.herois[i]);return `<article class="cartao-equipe" style="--cor:${h.cor}"><button type="button" class="troca-heroi" data-troca="${i}" aria-label="Trocar personagem da equipe ${i+1}. Agora: ${h.nome}">${A.heroi(h.id)}<span>Trocar</span></button><label><span class="so-leitor">Nome da equipe ${i+1}</span><input maxlength="18" data-nome="${i}" value="${esc(op.nomes[i])}" placeholder="Equipe ${i+1}"></label><p>${h.frase}.</p></article>`}).join('');
 $('#mEquipes').dataset.n=op.equipes;
 const lan=CC.sala.pronta(),tr=lan?'':'disabled title="Abra o jogo pelo START_LAN.bat para usar os celulares"';
 if(!lan&&op.resposta!=='turnos')op.resposta='turnos';
 $('#mAjustes').innerHTML=`<fieldset><legend>Nível</legend>${segmento('nivel',[['facil','Fácil'],['medio','Médio'],['dificil','Difícil']],op.nivel,'Nível')}<small>${{facil:'Tradução de palavras soltas já aparece.',medio:'Pistas quando a equipe pedir. +10% de XP.',dificil:'Textos mais longos e pistas caras. +25% de XP.'}[op.nivel]}</small></fieldset>
 <fieldset><legend>Tempo por pergunta</legend>${segmento('tempo',[[30,'30 s'],[60,'1 min'],[120,'2 min'],[0,'Livre']],op.tempo,'Tempo por pergunta')}<small>${op.tempo?'Responder rápido rende até 50 XP a mais.':'Sem relógio, no ritmo da turma.'}</small></fieldset>
 <fieldset><legend>Como responder</legend>${segmento('resposta',[['turnos','Por turnos'],['buzina','Buzina',tr],['votacao','Votação',tr]],op.resposta,'Como responder')}<small>${lan?{turnos:'Uma equipe por vez, na tela.',buzina:'No celular: quem apertar primeiro responde.',votacao:'No celular: todos votam e vale a maioria.'}[op.resposta]:'Buzina e votação pelo celular: abra pelo START_LAN.bat.'}</small></fieldset>`;
 const liga=(k,t,d)=>`<label class="liga"><input type="checkbox" data-liga="${k}" ${op[k]?'checked':''}><span><b>${t}</b>${d}</span></label>`;
 $('#mExtrasCorpo').innerHTML=(modo==='rapida'?`<fieldset><legend>Perguntas na aula rápida</legend>${segmento('questoes',[8,12,16,20].map(n=>[n,n]),op.questoes,'Quantidade de perguntas')}</fieldset>`:'')+(op.resposta==='votacao'?`<fieldset><legend>Alunos por equipe, no máximo</legend>${segmento('porEquipe',[6,12,20,40].map(n=>[n,n]),op.porEquipe,'Alunos por equipe')}</fieldset>`:'')+`<div class="ligas">${op.resposta==='votacao'?'':liga('poderes','Poderes','50/50, congelar, dobro e segunda chance.')+liga('surpresas','Surpresas','Algumas rodadas trazem um bônus.')}${liga('revisao','Revisar erros','A pergunta errada volta mais tarde.')}</div>`;
 $('#mComecar').textContent=modo==='campanha'?'Entrar na internet':'Começar a aula';
}
function comecar(){
 salvarOpcoes();
 const nomes=op.nomes.slice(0,op.equipes).map((n,i)=>(n.trim()||`Equipe ${i+1}`).toLowerCase());
 if(new Set(nomes).size<nomes.length){avisar('Duas equipes estão com o mesmo nome.');return}
 const vai=()=>{X.nova(modo);const entrar=()=>modo==='campanha'?mapa():X.mostrar();if(J().resposta!=='turnos')CC.sala.lobby(entrar,()=>{X.sair();X.esquecer();inicio()});else entrar()};
 if(!op.viuGuia)guia(vai);else vai();
}
function escolherHeroi(i){
 $('#xHeroi').innerHTML=A.HEROIS.map(h=>{const dono=op.herois.slice(0,op.equipes).indexOf(h.id);return `<button type="button" data-heroi="${h.id}" style="--cor:${h.cor}" aria-pressed="${dono===i}">${A.heroi(h.id,dono===i?'feliz':'normal')}<b>${h.nome}</b><small>${h.frase}</small>${dono>=0&&dono!==i?`<em>troca com ${esc(op.nomes[dono]||'Equipe '+(dono+1))}</em>`:''}</button>`}).join('');
 $('#xHeroi').onclick=e=>{const b=e.target.closest('[data-heroi]');if(!b)return;const k=op.herois.indexOf(b.dataset.heroi),antes=op.herois[i];op.herois[i]=b.dataset.heroi;if(k>=0&&k!==i)op.herois[k]=antes;salvarOpcoes();fechar('d-heroi');montar();$(`[data-troca="${i}"]`)?.focus()};
 abrir('d-heroi');
}

/* ============================== mapa ============================== */
const chip=(t,i,ativo)=>`<div class="chip ${ativo?'vez':''}" style="--cor:${heroiDe(t.heroi).cor}">${A.heroi(t.heroi)}<span><b>${esc(t.nome)}</b><small>${mil(t.xp)} XP${t.seq>=3?` ${ic('fogo','chama')}${t.seq}`:''}</small></span></div>`;
function mapa(acabou=false){
 const j=J(),n=j.feitos.filter(Boolean).length;
 $('#aTitulo').textContent=n===4?'O caminho está livre':acabou?'Mundo restaurado!':n?'Escolha o próximo mundo':'Escolha um mundo';
 $('#aTexto').textContent=n===4?'BOOMER.EXE perdeu os quatro servidores. Hora de desligar o vírus.':`${n} de 4 mundos em ordem. Restaure todos para enfrentar o BOOMER.EXE.`;
 $('#aPlacar').innerHTML=j.equipes.map((t,i)=>chip(t,i,false)).join('');
 $('#aMundos').innerHTML=MUNDOS.map((m,i)=>{const feito=j.feitos[i],preso=i===4&&n<4;return `<button type="button" class="mundo ${feito?'feito':''} ${preso?'preso':''} ${i===4?'chefao':''}" style="--cor:${m.cor}" data-mundo="${i}" ${preso?'disabled':''}><span class="foto" style='background-image:${A.cena(i)}'>${i===4?A.boomer(preso?1:2):''}</span><span class="texto"><b>${m.nome}</b><small>${m.texto}</small><em>${feito?ic('certo')+'Em ordem · jogar de novo':preso?ic('cadeado')+`Faltam ${4-n} mundos`:i===4?'Enfrentar':'Entrar'}</em></span></button>`}).join('');
 if(acabou)CC.tocar('surpresa');ir('mapa',0);
}

/* ============================== pergunta ============================== */
const LETRA='ABCD',NOMES=['lagQueen','pixelPanda','user_404','ghost.typing','mari_afk','leo.exe','bia_online','dudaStream','noah.png','tia_do_wifi'];
const remetente=(id,k)=>NOMES[([...String(id)].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7)>>>0)%NOMES.length+k]||NOMES[k];
function pergunta(){
 const j=J(),r=R(),boss=X.chefe(),z=boss?4:r.q.z,m=MUNDOS[z],t=X.equipe();
 const tela=$('#t-jogo');tela.className='tela'+(boss?' boss':'')+' '+j.resposta;tela.style.setProperty('--mundo',m.cor);
 $('#jMundo').textContent=boss?'BOOMER.EXE':j.mundo===X.RAPIDA?'Aula rápida':m.nome;
 $('#jTrilha').hidden=boss;if(!boss)trilha();
 $('#jVida').hidden=!boss;$('#jVilao').hidden=!boss;if(boss){vida();vilao()}
 const f=$('#jFaixa');f.hidden=!(r.f.ev||r.f.rev);f.innerHTML=r.f.rev?'Revisão: esta gíria já escapou uma vez. Vale metade do XP.':r.f.ev?ic('raio')+X.SURPRESAS[r.f.ev]:'';if(r.f.ev&&r.fase!=='buzina')CC.tocar('surpresa');
 $('#jPergunta').textContent=r.q.p||'Qual alternativa está certa?';
 const falas=CC.falas(r.q.chat),cena=falas.length&&!falas.some(x=>x.fala),tam=r.q.chat.length;
 $('#jMensagem').className=`mensagem ${cena?'cena':''} ${tam>125?'longa':tam>64?'media':''} ${r.pista?'com-pistas':''}`;
 $('#jMensagem').innerHTML=`<header>${cena?`<b>Cena</b><span>${m.onde}</span>`:`<i class="bolinha" aria-hidden="true">${esc((boss?'B':remetente(r.f.id,0)[0]).toUpperCase())}</i><b>${boss?'BOOMER.EXE':esc(remetente(r.f.id,0))}</b><span>${m.onde}</span>`}<div class="ferramentas"><button type="button" data-ouvir aria-label="Ouvir a mensagem">${ic('som')}<span>Ouvir</span></button><button type="button" data-ouvir="devagar" aria-label="Ouvir devagar">${ic('lento')}<span>Devagar</span></button><button type="button" id="jPista" data-pista>${ic('pistas')}<span></span></button></div></header>`+
  falas.map((x,k)=>`<p class="${x.fala?'fala':'narra'} ${falas.length>1&&k%2?'outra':''}" lang="${CC.linguaDe(x.texto).slice(0,2)}">${CC.linguaDe(x.texto)==='en-US'?CC.comPistas(x.texto,boss?'':r.q.g):esc(x.texto)}</p>`).join('');
 $('#jOpcoes').innerHTML=r.op.map((o,k)=>`<button type="button" class="opcao o${k}" data-op="${k}" aria-keyshortcuts="${LETRA[k]}"><i>${LETRA[k]}</i><span class="t"><span lang="en">${esc(o[0])}</span></span></button>`).join('');
 const maior=Math.max(...r.op.map(o=>o[0].length));$('#jOpcoes').className='opcoes '+(maior>95?'longas':maior>48?'medias':'');
 $('#jCorrecao').hidden=true;$('#jPe').hidden=false;
 pistas();ajudas();placar();heroiDaVez('pensa');relogio();
 ir('jogo',z);travar();
}
const travar=()=>{const r=R();$$('.opcao').forEach((b,k)=>{b.disabled=r.fase!=='respondendo'||r.fora.includes(k);b.classList.toggle('fora',r.fora.includes(k))})};
function trilha(){const j=J();$('#jTrilha').innerHTML=j.fila.map((f,k)=>`<i class="${f.ok===true?'sim':f.ok===false?'nao':k===j.i?'aqui':''}"></i>`).join('')+`<span>${j.i+1} de ${j.fila.length}</span>`}
function vida(){const c=J().chefe;$('#jVida').innerHTML=`<span>Energia</span><div class="barras" role="img" aria-label="Energia do chefão: ${c.hp} de ${c.max}">${Array.from({length:c.max},(_,k)=>`<i class="${k<c.hp?'tem':''}"></i>`).join('')}</div>`}
let faseDesenhada=-1;
function vilao(){const f=X.faseChefe(),v=$('#jVilao');if(f!==faseDesenhada||!v.innerHTML){v.innerHTML=A.boomer(f);faseDesenhada=f}}
function reagir(el,classe){el.classList.remove('leva','ataca','pula','treme');void el.offsetWidth;el.classList.add(classe)}
function heroiDaVez(humor){
 const j=J(),t=X.equipe(),espera=j.resposta!=='turnos'&&R().fase!=='respondendo'&&R().fase!=='corrigida';
 $('#jHeroi').innerHTML=espera?`${A.pix(humor)}<p><b>${j.resposta==='buzina'?'Quem sabe?':'Hora de votar'}</b><small>no celular</small></p>`:j.resposta==='votacao'?A.pix(humor):`${A.heroi(t.heroi,humor)}<p style="--cor:${heroiDe(t.heroi).cor}"><b>${esc(t.nome)}</b><small>${j.equipes.length>1&&R().fase!=='corrigida'?'é a sua vez':mil(t.xp)+' XP'}</small></p>`;
}
function placar(){const j=J();$('#jPlacar').innerHTML=j.equipes.map((t,i)=>chip(t,i,i===j.vez&&j.resposta!=='votacao'&&R().fase!=='buzina')).join('')}
function relogio(){
 const r=X.relogio,el=$('#jRelogio');el.hidden=!r.total||R().fase==='votando'||R().fase==='buzina';if(el.hidden)return;
 const s=Math.ceil(r.resta/1000),txt=s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:String(s),sp=$('span',el);if(sp.textContent!==txt)sp.textContent=txt;
 $('.anda',el).style.strokeDashoffset=(169.6*(1-r.resta/r.total)).toFixed(1);el.classList.toggle('fim',s<=5);el.classList.toggle('gelo',!!R().congelado);
}
function ajudas(){
 const j=J(),r=R(),t=X.equipe(),el=$('#jPoderes');travar();relogio();
 if(!j.poderes||r.fase==='votando'||r.fase==='buzina'){el.innerHTML='';return}
 const usando={dobro:r.dobro,chance:r.chance,congela:r.congelado,meio:r.fora.length>=2};
 el.innerHTML=Object.entries(X.PODERES).filter(([k])=>k!=='congela'||j.tempo).map(([k,p])=>`<button type="button" class="poder ${usando[k]?'usando':''}" data-poder="${k}" title="${p.texto}" aria-label="${p.nome}: ${p.texto}. Restam ${t.poderes[k]}" ${!t.poderes[k]||usando[k]||r.fase!=='respondendo'?'disabled':''}>${ic(p.icone)}<b>${p.nome}</b><small>${usando[k]?'ativo':t.poderes[k]}</small></button>`).join('');
}
function pistas(){
 const r=R(),b=$('#jPista'),custo=X.NIVEIS[J().nivel].pista;if(!b)return;
 $('#jMensagem').classList.toggle('com-pistas',r.pista);b.setAttribute('aria-pressed',r.pista);b.disabled=r.pista&&r.pistaPaga||r.fase==='votando';
 $('span',b).textContent=r.pista?'Pistas':custo?`Pistas −${custo} XP`:'Pistas';
 $$('.opcao .dica').forEach(d=>d.remove());
 if(r.pista)$$('.opcao').forEach((o,k)=>{const l=CC.pistasDaOpcao(r.op[k][0]);if(l.length)$('.t',o).insertAdjacentHTML('beforeend',`<small class="dica">${l.map(([a,p])=>`${esc(a)} = ${esc(p)}`).join(' · ')}</small>`)});
}
function quase(k){travar();$(`[data-op="${k}"]`).classList.add('errada');heroiDaVez('triste');ajudas();avisar('Quase! A segunda chance salvou: tente outra.')}

function correcao(c){
 const r=R(),j=J(),boss=X.chefe();CC.calar();
 $$('.opcao').forEach((b,k)=>{b.disabled=true;$('.dica',b)?.remove();b.classList.remove('fora');if(k===r.certa){b.classList.add('certa');const [en,pt]=r.op[k];if(pt&&pt!==en)$('.t',b).insertAdjacentHTML('beforeend',`<small class="pt">${esc(pt)}</small>`)}else b.classList.add(k===c.escolha?'errada':'apagada')});
 r.f.ok=c.ok;if(!boss)trilha();placar();heroiDaVez(c.ok?'feliz':'triste');reagir($('#jHeroi'),c.ok?'pula':'treme');
 if(boss){vida();vilao();reagir($('#jVilao'),c.ok?'leva':'ataca')}
 const tempo=c.escolha===-1,titulo=c.votos?(c.ok?'Votos revelados':'Ninguém acertou desta vez'):c.ok?(boss?'Golpe certeiro!':r.f.rev?'Agora sim, aprendeu!':['Mandou bem!','Isso mesmo!','Na mosca!'][j.i%3]):tempo?'O tempo acabou':'Quase!';
 const notas=[];
 if(c.fase)notas.push('BOOMER.EXE mudou de fase.');if(c.guardou)notas.push('O Sapo segurou a sequência.');if(c.poder)notas.push(`Poder ganho: ${X.PODERES[c.poder].nome}.`);if(c.revisar)notas.push('Esta pergunta volta mais tarde.');
 const novas=(c.cartas||[]).filter(x=>x.nova),el=$('#jCorrecao');
 el.className='correcao '+(c.ok?'bom':'ruim');
 el.innerHTML=(c.cartas?.length?`<button type="button" class="ganhou" data-verbete="${esc((novas[0]||c.cartas[0]).g.t)}" aria-label="Ver a carta ${esc((novas[0]||c.cartas[0]).g.t)}">${A.carta((novas[0]||c.cartas[0]).g)}<span>${novas.length?'Carta nova':'★'.repeat(c.cartas[0].estrelas)+'☆'.repeat(3-c.cartas[0].estrelas)}</span></button>`:'')+
  `<div class="diz"><h3>${titulo}${c.ganho?`<b class="xp">${c.ganho>0?'+':'−'}${Math.abs(c.ganho)} XP</b>`:''}</h3><p>${esc(r.q.ex)}${r.q.nota?' '+esc(r.q.nota):''}</p>${notas.length?`<p class="notas">${notas.map(esc).join(' ')}</p>`:''}${c.votos?`<div class="votos">${c.votos.map(v=>{const t=j.equipes[v.teamIndex],tot=Math.max(1,v.votes);return `<div class="${v.ok?'ok':''}"><b>${esc(t.nome)}</b><span class="colunas">${v.counts.map((n,k)=>`<i class="o${k}" style="--h:${Math.round(100*n/tot)}%" title="${LETRA[k]}: ${n}"></i>`).join('')}</span><small>${v.tie?'empate':v.choice===null?'sem votos':`foi de ${LETRA[v.choice]}`}${v.ganho?` · +${v.ganho} XP`:''}</small></div>`}).join('')}</div>`:''}</div>`+
  `<button type="button" class="bt forte" id="jProxima">${boss&&j.chefe.hp<=0?'Ver o resultado':j.i+1>=j.fila.length&&!boss?'Concluir':'Próxima'}${ic('seta')}</button>`;
 $('#jPe').hidden=true;el.hidden=false;$('#jProxima').focus({preventScroll:true});
}

/* ============================== resultado ============================== */
const titulo=x=>x>=5000?'Lenda da internet':x>=2500?'Mestre das gírias':x>=1000?'Decodificador':'Aprendiz do chat';
function fim(){
 const j=J(),ord=[...j.equipes].sort((a,b)=>b.xp-a.xp),pos=t=>1+j.equipes.filter(o=>o.xp>t.xp).length,feitas=j.equipes.reduce((n,t)=>n+t.feitas,0),certas=j.equipes.reduce((n,t)=>n+t.certas,0);
 $('#fTitulo').textContent=j.venceu?'A internet foi salva!':'Aula concluída!';
 const lider=ord.filter(t=>pos(t)===1);
 $('#fTexto').textContent=(j.venceu?'BOOMER.EXE foi desligado. ':'')+(j.equipes.length===1?`${lider[0].nome} fez ${mil(lider[0].xp)} XP.`:lider.length>1?`Empate entre ${lider.map(t=>t.nome).join(' e ')}.`:`${lider[0].nome} terminou na frente.`);
 const podio=ord.length===1?ord:[ord[1],ord[0],...ord.slice(2)];
 $('#fPodio').innerHTML=podio.map(t=>{const p=pos(t);return `<div class="degrau p${p}" style="--cor:${heroiDe(t.heroi).cor}">${p===1?`<svg class="coroa" viewBox="0 0 60 40" aria-hidden="true"><path d="M6 36L2 8l15 11L30 2l13 17L58 8l-4 28z" fill="#ffc94d"/><path d="M30 2l13 17L58 8l-4 28H38z" fill="#d99526"/></svg>`:''}${A.heroi(t.heroi,p===1?'feliz':'normal')}<div><strong>${ord.length>1?p+'º':ic('trofeu')}</strong><b>${esc(t.nome)}</b><span>${mil(t.xp)} XP</span><small>${titulo(t.xp)}<br>${t.certas} de ${t.feitas} certas</small></div></div>`}).join('')+(j.venceu?`<div class="caido" aria-hidden="true">${A.boomer(0)}</div>`:'');
 const erradas=[...new Set(j.historia.filter(h=>!h.ok&&h.t).map(h=>h.t))].filter(t=>!j.historia.some(h=>h.ok&&h.rev&&h.t===t)),cartas=new Set(j.equipes.flatMap(t=>t.cartas));
 const min=Math.max(1,Math.round(j.jogado/60000));
 $('#fResumo').innerHTML=`<dl><div><dt>Acertos</dt><dd>${feitas?Math.round(100*certas/feitas):0}%</dd></div><div><dt>Maior sequência</dt><dd>${Math.max(...j.equipes.map(t=>t.melhor))}</dd></div><div><dt>Gírias acertadas</dt><dd>${cartas.size}</dd></div><div><dt>Tempo jogado</dt><dd>${min} min</dd></div></dl>`+
 (erradas.length?`<h3>Vale rever com a turma</h3><div class="rever">${erradas.slice(0,12).map(t=>`<button type="button" data-verbete="${esc(t)}">${A.carta(CC.achar(t)||{t,cat:'internet'})}<b>${esc(t)}</b><small>${esc(CC.achar(t)?.pt||'')}</small></button>`).join('')}</div>`:`<h3>Nenhuma gíria ficou para trás</h3>`)+
 `<footer class="pe-folha"><button type="button" class="bt liso" id="fRelatorio">${ic('baixar')}Relatório (CSV)</button><button type="button" class="bt liso" data-ir="inicio">Início</button><button type="button" class="bt forte" id="fDeNovo">Jogar de novo</button></footer>`;
 ir('fim',j.venceu?0:3);
}
function relatorio(){
 const j=J(),q=v=>{let s=String(v??'');if(/^[=+\-@\t]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const linhas=[['equipe','giria','mundo','acertou','revisao','horario'],...j.historia.map(h=>[j.equipes[h.e]?.nome,h.g,MUNDOS[h.z].nome,h.ok?'sim':'não',h.rev?'sim':'não',new Date(h.em).toLocaleString('pt-BR')])];
 CC.baixar(`chat-chaos-${new Date().toLocaleDateString('sv')}.csv`,'\uFEFF'+linhas.map(l=>l.map(q).join(';')).join('\r\n'),'text/csv;charset=utf-8');
}
CC.baixar=(nome,texto,tipo)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};

/* ============================== pausa e opções ============================== */
function abrirPausa(){
 const emJogo=CC.telaAtual()==='jogo',aberta=emJogo&&R().fase!=='corrigida';if(emJogo)X.pausar(true);CC.calar();
 $('#xPausa').innerHTML=`<button type="button" class="bt forte" data-faz="voltar">${ic('play')}Continuar</button><button type="button" class="bt liso" data-faz="dicionario" ${aberta?'disabled':''}>${ic('livro')}Cartas e dicionário${aberta?'<small>abre depois da resposta</small>':''}</button>${J()?.resposta!=='turnos'?`<button type="button" class="bt liso" data-faz="sala">${ic('celular')}Endereço para os celulares</button>`:''}<button type="button" class="bt liso" data-faz="opcoes">${ic('ajuste')}Opções</button><button type="button" class="bt liso" data-faz="sair">${ic('casa')}Sair para o início<small>a partida fica guardada</small></button>`;
 abrir('d-pausa');
}
$('#d-pausa').addEventListener('close',()=>{if(CC.telaAtual()==='jogo'&&!$('#d-opcoes').open&&!$('#d-sala').open)X.pausar(false)});
function abrirOpcoes(){
 $('#xOpcoes').innerHTML=`<fieldset><legend>Som</legend>${segmento('som',[[true,'Ligado'],[false,'Desligado']],op.som,'Som')}</fieldset><fieldset><legend>Animações</legend>${segmento('movimento',[['auto','Como no Windows'],['sim','Ligadas'],['nao','Desligadas']],op.movimento,'Animações')}</fieldset><button type="button" class="bt liso" data-faz="cheia">${ic('cheia')}Tela cheia</button>`;
 abrir('d-opcoes');
}
$('#d-opcoes').addEventListener('close',()=>{if(CC.telaAtual()==='jogo')X.pausar(false)});

/* ============================== guia: três passos, o primeiro jogável ============================== */
let depois=null,passo=0,respondeu=false;
function guia(f=null){depois=f;passo=0;respondeu=false;desenharGuia();abrir('d-guia')}
function desenharGuia(){
 const P=[
  {t:'Leia a mensagem e descubra a gíria',c:`<div class="mensagem mini"><p class="fala" lang="en"><mark>GG</mark>! That was a fun game!</p></div><p>O que a pessoa quis dizer com <b>GG</b>? Toque em uma opção.</p><div class="treino">${['Good game! Nice match.','I need a nap.','See you tomorrow.'].map((t,i)=>`<button type="button" data-treino="${i}" lang="en">${t}</button>`).join('')}</div><p class="retorno" role="status"></p>`},
  {t:'Travou? Peça ajuda',c:`<ul class="ajudas-guia"><li>${ic('pistas')}<span><b>Pistas</b> mostram o sentido de cada palavra comum, menos o da gíria.</span></li><li>${ic('som')}<span><b>Ouvir</b> lê a mensagem em inglês, no ritmo normal ou devagar.</span></li>${Object.values(X.PODERES).map(p=>`<li>${ic(p.icone)}<span><b>${p.nome}</b> ${p.texto.toLowerCase()}.</span></li>`).join('')}</ul><p>Os poderes recarregam a cada mundo.</p>`},
  {t:'Restaure os mundos e desligue o vírus',c:`<div class="fila-guia">${A.boomer(1)}</div><p>Cada acerto rende XP e uma carta. Três acertos seguidos dão bônus. Com os quatro mundos em ordem, a turma enfrenta o BOOMER.EXE traduzindo mensagens inteiras.</p>`}];
 const p=P[passo];
 $('#xGuia').innerHTML=`<div class="guia-topo">${A.pix(passo===2?'feliz':'normal')}<div><h2 id="tGuia">${p.t}</h2><div class="pontos" aria-label="Passo ${passo+1} de 3">${P.map((_,i)=>`<i class="${i===passo?'aqui':''}"></i>`).join('')}</div></div></div>${p.c}<footer class="pe-folha"><button type="button" class="bt liso" data-guia="pular">${depois?'Pular':'Fechar'}</button><button type="button" class="bt forte" data-guia="seguir">${passo<2?'Próximo':depois?'Jogar':'Entendi'}</button></footer>`;
}
$('#d-guia').addEventListener('click',e=>{
 const t=e.target.closest('[data-treino]');
 if(t){const ok=t.dataset.treino==='0';t.classList.add(ok?'certa':'errada');$('.retorno').textContent=ok?'Isso! GG = good game, “bom jogo”.':'Ainda não. A mensagem fala de uma partida divertida.';CC.tocar(ok?'certo':'errado');if(ok)$$('[data-treino]').forEach(b=>b.disabled=true);return}
 const b=e.target.closest('[data-guia]');if(!b)return;
 if(b.dataset.guia==='seguir'&&passo<2){passo++;desenharGuia();$('#d-guia [data-guia="seguir"]').focus();return}
 fechar('d-guia');
});
$('#d-guia').addEventListener('close',()=>{op.viuGuia=true;salvarOpcoes();const f=depois;depois=null;f?.()});

/* ============================== cliques e teclado ============================== */
const FAZ={campanha:()=>abrirMontagem('campanha'),rapida:()=>abrirMontagem('rapida'),continuar,voltar:()=>fechar('d-pausa'),
 dicionario:()=>{const v=CC.telaAtual();fechar('d-pausa');CC.estudo.abrir(v==='jogo'?()=>{ir('jogo',X.chefe()?4:R().q.z)}:()=>mapa())},
 sala:()=>{CC.sala.mostrarEndereco();fechar('d-pausa')},opcoes:()=>{abrirOpcoes();fechar('d-pausa')},sair:()=>{fechar('d-pausa');X.sair();inicio()},cheia:CC.telaCheia};
const IR={inicio:async()=>{if(CC.telaAtual()==='professor'&&!await CC.telaProfessor.podeSair())return;inicio()},estudo:()=>CC.estudo.abrir(inicio),professor:()=>CC.telaProfessor.abrir(),guia:()=>guia(),opcoes:abrirOpcoes};
document.addEventListener('click',e=>{
 const q=s=>e.target.closest(s);let b;
 if(b=q('[data-faz]'))return FAZ[b.dataset.faz]?.();
 if(b=q('[data-ir]'))return IR[b.dataset.ir]?.();
 if(q('[data-pausa]'))return abrirPausa();
 if(b=q('[data-op]'))return X.responder(+b.dataset.op);
 if(b=q('[data-poder]'))return X.usarPoder(b.dataset.poder);
 if(q('[data-pista]')){const r=R();if(r.pista&&!r.pistaPaga){r.pista=false;pistas()}else if(!r.pista&&J().nivel==='facil'){r.pista=true;pistas()}else X.usarPista();return}
 if(b=q('[data-ouvir]')){const t=R().q.chat;return CC.falar(t,CC.linguaDe(t),b.dataset.ouvir==='devagar')}
 if(b=q('[data-mundo]')){X.entrarMundo(+b.dataset.mundo);return}
 if(b=q('[data-troca]'))return escolherHeroi(+b.dataset.troca);
 if(b=q('[data-verbete]'))return CC.estudo.verbete('giria',b.dataset.verbete);
 if(q('#jProxima'))return X.avancar();
 if(q('#mComecar'))return comecar();
 if(q('#fRelatorio'))return relatorio();
 if(q('#fDeNovo')){modo=J().modo;montar();return ir('montar',modo==='campanha'?0:1)}
 if(b=q('[data-seg]')){
  const k=b.dataset.seg,v=b.dataset.v;if(!(k in op))return;
  op[k]=v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v;salvarOpcoes();
  if(k==='som'||k==='movimento'){CC.aplicarMovimento();abrirOpcoes()}else montar();
  $(`[data-seg="${k}"][data-v="${v}"]`)?.focus();
 }
});
document.addEventListener('input',e=>{const i=e.target.dataset?.nome;if(i!==undefined){op.nomes[+i]=e.target.value;salvarOpcoes()}});
document.addEventListener('change',e=>{const k=e.target.dataset?.liga;if(k){op[k]=e.target.checked;salvarOpcoes()}});
document.addEventListener('keydown',e=>{
 if(/^Arrow/.test(e.key)&&e.target.matches?.('[role=radio]')){const l=$$('[role=radio]:not(:disabled)',e.target.parentElement),n=l[(l.indexOf(e.target)+(/Right|Down/.test(e.key)?1:l.length-1))%l.length];e.preventDefault();n.click();return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 /* sem o preventDefault, o mesmo Esc que abre a janela já a fecharia */
 if(e.key==='Escape'&&['jogo','mapa'].includes(CC.telaAtual())){e.preventDefault();return abrirPausa()}
 if(CC.telaAtual()!=='jogo')return;
 const k='abcd'.indexOf(e.key.toLowerCase()),n='1234'.indexOf(e.key),r=R();
 if((k>=0||n>=0)&&r.fase==='respondendo')X.responder(k>=0?k:n);
 else if((e.key==='ArrowRight'||e.key==='Enter'&&e.target.tagName!=='BUTTON')&&r.fase==='corrigida')X.avancar();
 else if(e.key.toLowerCase()==='p')$('#jPista')?.click();
 else if(e.key.toLowerCase()==='o')$('[data-ouvir]')?.click();
});
CC.tela={inicio,mapa,pergunta,relogio,ajudas,pistas,quase,correcao,fim,placar,heroiDaVez,travar};

/* ícones fixos e partida */
$$('[data-pausa]').forEach(b=>b.innerHTML=ic('menu'));$$('[data-fecha]').forEach(b=>b.innerHTML=ic('fechar'));$('#eVoltar').innerHTML=$('#t-professor .redondo').innerHTML=ic('voltar');
document.body.classList.toggle('com-central',!!document.querySelector('#central-pwa-nav'));addEventListener('load',()=>document.body.classList.toggle('com-central',!!document.querySelector('#central-pwa-nav')));
addEventListener('beforeunload',CC.calar);
CC.sala.testar();CC.telaProfessor.sincronizar();inicio();
})();
