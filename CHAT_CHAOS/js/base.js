/* CHAT CHAOS · base: atalhos, opções guardadas, som, voz, avisos e troca de telas. */
window.CC=window.CC||{};
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const embaralhar=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const guardar={
 ler(k,padrao=null){try{const v=JSON.parse(localStorage.getItem(k));return v??padrao}catch{return padrao}},
 gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},
 apagar(k){try{localStorage.removeItem(k)}catch{}}
};

/* ---------- opções ---------- */
const CHAVE='chatChaos.opcoes.v1',CHAVE_SOM='chatChaos.sound.v2';
const PADRAO={movimento:'auto',equipes:2,nomes:['Equipe 1','Equipe 2','Equipe 3','Equipe 4'],herois:['pixel','nova','byte','ghost'],nivel:'facil',tempo:60,questoes:16,surpresas:true,poderes:true,revisao:true,resposta:'turnos',porEquipe:12,viuGuia:false};
const op={...PADRAO,...guardar.ler(CHAVE,{})};
if(!Array.isArray(op.nomes)||op.nomes.length!==4)op.nomes=[...PADRAO.nomes];
if(!Array.isArray(op.herois)||op.herois.length!==4||new Set(op.herois).size!==4||op.herois.some(h=>!CC.arte.HEROIS.some(x=>x.id===h)))op.herois=[...PADRAO.herois];
op.som=guardar.ler(CHAVE_SOM,1)!==0;
const salvarOpcoes=()=>{const {som,...resto}=op;guardar.gravar(CHAVE,resto);guardar.gravar(CHAVE_SOM,som?1:0)};
const pouco=matchMedia('(prefers-reduced-motion: reduce)');
const animado=()=>op.movimento==='sim'||op.movimento==='auto'&&!pouco.matches;
const aplicarMovimento=()=>document.documentElement.classList.toggle('calmo',!animado());
pouco.addEventListener?.('change',aplicarMovimento);aplicarMovimento();

/* ---------- som: tudo sintetizado, nenhum arquivo ---------- */
let ctx=null,saida=null;
function audio(){
 if(!op.som)return null;
 try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();const c=ctx.createDynamicsCompressor();saida=ctx.createGain();saida.gain.value=.5;saida.connect(c);c.connect(ctx.destination)}
  if(ctx.state==='suspended')ctx.resume();return ctx}catch{return null}
}
/* nota de marimba: fundamental + parcial que morre depressa */
function nota(f,d=.35,v=.3,atraso=0,tipo='sine'){
 const c=audio();if(!c)return;const t=c.currentTime+atraso;
 [[1,v,d],[3.9,v*.22,d*.25]].forEach(([m,g0,dur])=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(g0,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(saida);o.start(t);o.stop(t+dur+.02)});
}
function ruido(d=.2,v=.25,freq=800,atraso=0){
 const c=audio();if(!c)return;const t=c.currentTime+atraso,b=c.createBuffer(1,Math.ceil(c.sampleRate*d),c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=v;s.connect(f);f.connect(g);g.connect(saida);s.start(t);
}
const SONS={
 toque:()=>nota(660,.09,.09),abrir:()=>{nota(392,.18,.12);nota(587,.22,.12,.06)},
 certo:()=>[523,659,784,1047].forEach((f,i)=>nota(f,.42,.24,i*.075)),
 errado:()=>{nota(233,.35,.26,0,'triangle');nota(175,.5,.26,.14,'triangle')},
 poder:()=>[440,554,740].forEach((f,i)=>nota(f,.25,.16,i*.05)),
 surpresa:()=>[587,740,880,1175].forEach((f,i)=>nota(f,.2,.13,i*.06)),
 golpe:()=>{ruido(.32,.6,520);nota(98,.4,.45,0,'triangle');[523,784].forEach((f,i)=>nota(f,.4,.2,.12+i*.08))},
 rugido:()=>{ruido(.6,.4,260);nota(70,.7,.4,0,'sawtooth')},
 buzina:()=>{nota(880,.3,.3,0,'square');nota(1175,.4,.22,.08,'square')},
 tique:()=>nota(980,.05,.12),carta:()=>[784,988,1319].forEach((f,i)=>nota(f,.5,.12,.35+i*.07)),
 vitoria:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>nota(f,.6,.24,i*.13))
};
const tocar=n=>{if(op.som)SONS[n]?.()};

/* ---------- voz do navegador ---------- */
const temVoz='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
if(temVoz){speechSynthesis.getVoices();speechSynthesis.addEventListener?.('voiceschanged',()=>speechSynthesis.getVoices())}
function falar(texto,lingua='en-US',devagar=false){
 if(!temVoz){avisar('Este navegador não tem voz. Use o Chrome ou o Edge.');return}
 const limpo=String(texto||'').replace(/[“”"]/g,'').replace(/_{2,}/g,lingua==='en-US'?' blank ':' lacuna ').replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').trim();if(!limpo)return;
 const vozes=speechSynthesis.getVoices(),alvo=lingua.toLowerCase(),norm=v=>v.lang.toLowerCase().replace('_','-');
 const voz=vozes.find(v=>norm(v)===alvo&&v.localService)||vozes.find(v=>norm(v)===alvo)||vozes.find(v=>norm(v).startsWith(alvo.slice(0,2)));
 if(vozes.length&&!voz)avisar(lingua==='en-US'?'Este computador não tem voz em inglês instalada.':'Este computador não tem voz em português instalada.');
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(limpo);u.lang=lingua;u.rate=devagar?.65:.95;if(voz)u.voice=voz;
 u.onerror=e=>{if(!['interrupted','canceled','cancelled'].includes(e.error))avisar('Não consegui tocar a voz. Confira o volume do computador.')};
 speechSynthesis.speak(u);
}
const calar=()=>{if(temVoz)speechSynthesis.cancel()};
const linguaDe=t=>/[ãõçáéíóúâêô]|\b(escolha|encontre|uma?|aluno|colega|escreveu|mensagem|partida|contexto|pessoa|quatro|observe|linha)\b/i.test(t)?'pt-BR':'en-US';

/* ---------- avisos, janelas e telas ---------- */
let relogioAviso=0;
function avisar(msg){const t=$('#aviso');t.textContent=msg;t.classList.add('ver');clearTimeout(relogioAviso);relogioAviso=setTimeout(()=>t.classList.remove('ver'),Math.max(2200,msg.length*55))}
function abrir(id){const d=$('#'+id);if(!d.open)d.showModal();return d}
function fechar(id){const d=$('#'+id);if(d.open)d.close()}
function confirmar({titulo,texto='',sim='Sim',nao='Cancelar'}){
 return new Promise(ok=>{const d=$('#d-confirmar');$('h2',d).textContent=titulo;$('p',d).textContent=texto;$('.sim',d).textContent=sim;$('.nao',d).textContent=nao;
  let r=false;$('.sim',d).onclick=()=>{r=true;d.close()};$('.nao',d).onclick=()=>d.close();d.onclose=()=>{d.onclose=null;ok(r)};d.showModal();$('.nao',d).focus()});
}
let cenaAtual=-1;
function fundo(n){if(n===cenaAtual)return;cenaAtual=n;const f=$('#fundo');f.style.backgroundImage=CC.arte.cena(n);f.classList.remove('entra');void f.offsetWidth;f.classList.add('entra')}
function ir(tela,cena=0){
 calar();$$('.tela').forEach(t=>t.hidden=t.id!=='t-'+tela);document.body.dataset.tela=tela;fundo(cena);scrollTo(0,0);
 const alvo=$(`#t-${tela} h1, #t-${tela} h2`);if(alvo){alvo.tabIndex=-1;alvo.focus({preventScroll:true})}
}
const telaAtual=()=>document.body.dataset.tela;
function telaCheia(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>avisar('O navegador não deixou abrir em tela cheia. Tente F11.'))}
document.addEventListener('click',e=>{
 const d=e.target;if(d.tagName==='DIALOG'&&!d.dataset.firme){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}
 const x=d.closest?.('[data-fecha]');if(x)x.closest('dialog').close();
 if(d.closest?.('button')&&!d.closest('.opcao,[data-mudo]'))tocar('toque');
});
/* interruptor e grupos de escolha usados em várias telas */
const segmento=(nome,itens,atual,rotulo)=>`<div class="segmento" role="radiogroup" aria-label="${esc(rotulo)}">${itens.map(([v,t,extra=''])=>`<button type="button" role="radio" aria-checked="${String(v)===String(atual)}" data-seg="${nome}" data-v="${esc(v)}" ${extra}>${t}</button>`).join('')}</div>`;
Object.assign(CC,{$,$$,esc,embaralhar,guardar,op,salvarOpcoes,animado,aplicarMovimento,tocar,falar,calar,linguaDe,avisar,abrir,fechar,confirmar,ir,telaAtual,telaCheia,fundo,segmento});
})();
