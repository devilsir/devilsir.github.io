/* CHAT CHAOS · celulares da turma: QR code, sala de espera, buzina e votação (fala com server.py). */
(()=>{
'use strict';
const {$,esc,avisar,abrir,fechar}=CC,ic=CC.arte.icone,X=CC.partida;
let ligado=false,endereco='',rodada='',vigia=0,nova=true,encerrando=false,ultimo=null,fila=Promise.resolve();

/* ============================== QR code (modo byte, correção M, versões 1 a 6) ============================== */
function qr(texto){
 const dados=[...new TextEncoder().encode(texto)],TAB=[[16,10,1],[28,16,1],[44,26,1],[64,18,2],[86,24,2],[108,16,4]],v=TAB.findIndex(t=>dados.length+2<=t[0]);
 if(v<0)return null;const [cap,ec,blocos]=TAB[v],n=21+4*v;
 const bits=[];const por=(x,q)=>{for(let i=q-1;i>=0;i--)bits.push(x>>i&1)};
 por(4,4);por(dados.length,8);dados.forEach(b=>por(b,8));por(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
 const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let k=0;cw.length<cap;k++)cw.push(k%2?17:236);
 const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x>255)x^=285}
 const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
 let ger=[1];for(let i=0;i<ec;i++){const g=Array(ger.length+1).fill(0);ger.forEach((c,k)=>{g[k]^=c;g[k+1]^=mul(c,EXP[i])});ger=g}
 const rs=b=>{const r=[...b,...Array(ec).fill(0)];for(let i=0;i<b.length;i++){const f=r[i];if(f)ger.forEach((c,k)=>r[i+k]^=mul(c,f))}return r.slice(b.length)};
 const tam=cap/blocos,B=Array.from({length:blocos},(_,i)=>cw.slice(i*tam,(i+1)*tam)),E=B.map(rs),fim=[];
 for(let i=0;i<tam;i++)B.forEach(b=>fim.push(b[i]));for(let i=0;i<ec;i++)E.forEach(e=>fim.push(e[i]));
 const M=Array.from({length:n},()=>Array(n).fill(null)),F=Array.from({length:n},()=>Array(n).fill(false));
 const pos=(l,c,x)=>{if(l>=0&&c>=0&&l<n&&c<n){M[l][c]=x;F[l][c]=true}};
 for(const [l,c] of [[0,0],[0,n-7],[n-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const d=Math.max(Math.abs(i-3),Math.abs(j-3));pos(l+i,c+j,d<=3&&d!==2?1:0)}
 for(let i=8;i<n-8;i++){pos(6,i,1-i%2);pos(i,6,1-i%2)}
 if(v)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)pos(n-7+i,n-7+j,Math.max(Math.abs(i),Math.abs(j))!==1?1:0);
 for(let i=0;i<9;i++){if(!F[8][i])pos(8,i,0);if(!F[i][8])pos(i,8,0)}for(let i=0;i<8;i++){pos(8,n-1-i,0);pos(n-1-i,8,0)}pos(n-8,8,1);
 let k=0,cima=true;for(let c=n-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<n;i++){const l=cima?n-1-i:i;for(const x of [c,c-1])if(!F[l][x]){M[l][x]=k<fim.length*8?fim[k>>3]>>(7-k%8)&1:0;k++}}cima=!cima}
 const MASC=[(l,c)=>(l+c)%2,l=>l%2,(l,c)=>c%3,(l,c)=>(l+c)%3,(l,c)=>((l>>1)+Math.floor(c/3))%2,(l,c)=>l*c%2+l*c%3,(l,c)=>(l*c%2+l*c%3)%2,(l,c)=>((l+c)%2+l*c%3)%2];
 const pronto=m=>{
  const Q=M.map((r,l)=>r.map((x,c)=>F[l][c]?x:x^(MASC[m](l,c)===0?1:0)));
  let d=m<<10;for(let i=14;i>9;i--)if(d>>i&1)d^=1335<<(i-10);const f=(m<<10|d)^21522,b=i=>f>>i&1;   /* correção M = 00 */
  for(let i=0;i<6;i++){Q[8][i]=b(14-i);Q[i][8]=b(i)}Q[8][7]=b(8);Q[8][8]=b(7);Q[7][8]=b(6);
  for(let i=0;i<8;i++)Q[8][n-1-i]=b(i);for(let i=0;i<7;i++)Q[n-1-i][8]=b(14-i);Q[n-8][8]=1;return Q};
 const nota=Q=>{let p=0;const T=Q[0].map((_,c)=>Q.map(r=>r[c]));
  for(const G of [Q,T])for(const r of G){const s=r.join('');for(const x of s.match(/0{5,}|1{5,}/g)||[])p+=x.length-2;for(let i=0;i<n-10;i++)if(/^(10111010000|00001011101)/.test(s.slice(i,i+11)))p+=40}
  for(let l=0;l<n-1;l++)for(let c=0;c<n-1;c++)if(Q[l][c]===Q[l+1][c]&&Q[l][c]===Q[l][c+1]&&Q[l][c]===Q[l+1][c+1])p+=3;
  return p+Math.floor(Math.abs(Q.flat().filter(Boolean).length*20/(n*n)-10))*10};
 return [0,1,2,3,4,5,6,7].map(pronto).sort((a,b)=>nota(a)-nota(b))[0];
}
function desenhoQr(texto){const m=qr(texto);if(!m)return '';const n=m.length;return `<svg class="qr" viewBox="-3 -3 ${n+6} ${n+6}" role="img" aria-label="QR code para ${esc(texto)}" shape-rendering="crispEdges"><rect x="-3" y="-3" width="${n+6}" height="${n+6}" fill="#fff"/><path d="${m.map((r,l)=>r.map((x,c)=>x?`M${c} ${l}h1v1h-1z`:'').join('')).join('')}" fill="#12303f"/></svg>`}

/* ============================== conversa com o servidor ============================== */
async function post(rota,dados){const r=await fetch('/api/'+rota,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(dados),signal:AbortSignal.timeout(6000)}),v=await r.json();if(!r.ok)throw new Error(v.error||r.status);return v}
/* abrir, pausar e encerrar saem em fila: um clique rápido não pode chegar ao servidor fora de ordem */
function comando(rota,dados){const p=fila.then(()=>post(rota,dados));fila=p.catch(()=>{});return p}
const estado=()=>fetch('/api/state',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});
async function testar(){
 if(location.protocol!=='http:')return;
 try{const d=await estado();if(!d.address)return;ligado=true;endereco=d.address;if(CC.telaAtual()==='montar')$('[data-seg="equipes"][aria-checked="true"]')?.click()}catch{}
}
const times=()=>X.J.equipes.map((t,i)=>({index:i,name:t.nome,avatar:t.heroi,members:X.J.porEquipe||12}));
const codigo=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
function vigiar(f){clearInterval(vigia);const minha=rodada;let ocupado=false;vigia=setInterval(async()=>{if(ocupado)return;ocupado=true;try{const d=await estado();if(minha===rodada&&d.round===rodada)f(d)}catch{}ocupado=false},700)}

/* ---------- sala de espera ---------- */
let aoEntrar=null,aoSair=null;
const convite=()=>`${desenhoQr(endereco)}<div><p>No celular, no mesmo Wi‑Fi, aponte a câmera ou digite:</p><strong class="endereco">${esc(endereco.replace(/^http:\/\/|\/$/g,''))}</strong></div>`;
async function lobby(entrar,sair){
 aoEntrar=entrar;aoSair=sair||(()=>{X.sair();CC.tela.inicio()});nova=true;rodada=codigo();ultimo=null;
 const voto=X.J.resposta==='votacao';
 $('#xSala').innerHTML=`<h2 id="tSala">Conectem os celulares</h2><div class="convite">${convite()}</div><div class="presenca" id="sPresenca"></div><footer class="pe-folha"><button type="button" class="bt liso" data-sala="sair">Voltar</button><button type="button" class="bt forte" data-sala="entrar">Começar</button></footer>`;
 abrir('d-sala');
 try{const d=await comando('reset',{mode:voto?'vote':'projector',round:rodada,lobby:true,newGame:true,teams:times()});if(!rodada||d.round!==rodada)return;nova=false;presenca(d);if(voto)vigiar(presenca)}
 catch{$('#sPresenca').innerHTML='<p>O servidor não respondeu. Confira a janela do START_LAN e tente de novo.</p>'}
}
function presenca(d){
 const el=$('#sPresenca');if(!el)return;
 el.innerHTML=X.J.resposta==='votacao'?d.teams.map(t=>`<div><b>${esc(t.name)}</b><span>${t.registered} ${t.registered===1?'aluno':'alunos'}</span></div>`).join(''):'<p>Cada aluno escolhe a equipe no celular. Quem apertar a buzina primeiro responde aqui na tela.</p>';
}
function mostrarEndereco(){
 $('#xSala').innerHTML=`<h2 id="tSala">Celulares da turma</h2><div class="convite">${convite()}</div><footer class="pe-folha"><button type="button" class="bt forte" data-sala="fechar">Voltar ao jogo</button></footer>`;abrir('d-sala');
}
$('#d-sala').addEventListener('click',e=>{
 const b=e.target.closest('[data-sala]');if(!b)return;const f=b.dataset.sala;
 if(f==='entrar'){const g=aoEntrar;aoEntrar=null;clearInterval(vigia);fechar('d-sala');g?.()}
 if(f==='sair'){const g=aoSair;aoEntrar=null;clearInterval(vigia);fechar('d-sala');g?.()}
 if(f==='fechar')fechar('d-sala');
});
$('#d-sala').addEventListener('cancel',e=>e.preventDefault());
$('#d-sala').addEventListener('close',()=>{if(CC.telaAtual()==='jogo')X.pausar(false)});

/* ---------- rodada ---------- */
async function abrirRodada(){
 const J=X.J,R=X.R,voto=J.resposta==='votacao';rodada=codigo();encerrando=false;ultimo=null;clearInterval(vigia);const minha=rodada;
 if(voto)urna(null);else $('#jPoderes').innerHTML=`<p class="espera">${ic('celular')}Buzinas ligadas. Quem aperta primeiro?</p>`;
 const dados={mode:voto?'vote':'projector',round:rodada,newGame:nova,teams:times(),timeLimitSeconds:voto&&J.tempo?J.tempo+(R.f.ev==='tempo'?15:0):0};
 if(voto)dados.question={prompt:R.q.p,chat:CC.falas(R.q.chat).map(f=>f.texto).join('\n'),answers:R.op.map(o=>o[0]),words:R.pista?CC.listaDePistas(R.q):[],type:X.chefe()?'boss':'normal'};
 try{
  const d=await comando('reset',dados);if(minha!==rodada)return;nova=false;
  if(R.pausado)pausar(true);
  if(voto){urna(d);vigiar(urna)}else vigiar(x=>{if(x.winner){clearInterval(vigia);X.quemBuzinou(+x.winner.teamIndex)}});
 }catch{
  if(minha!==rodada)return;
  if(await CC.confirmar({titulo:'O servidor da sala não respondeu',texto:'Confira se a janela do START_LAN continua aberta.',sim:'Tentar de novo',nao:'Seguir por turnos'}))abrirRodada();else{clearInterval(vigia);X.semSala()}
 }
}
function urna(d){
 if(X.R.fase!=='votando')return;const el=$('#jPoderes');
 if(d){ultimo=d;const s=d.timeRemainingSeconds,r=$('#jRelogio');r.hidden=s===null;if(s!==null){$('span',r).textContent=s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:s;$('.anda',r).style.strokeDashoffset=169.6*(1-s/Math.max(1,d.timeLimitSeconds));r.classList.toggle('fim',s<=5)}
  if(d.voteClosed&&!encerrando){revelar();return}}
 const t=d?.teams||[],votos=t.reduce((n,x)=>n+x.voted,0),gente=t.reduce((n,x)=>n+x.registered,0),todos=gente>0&&votos===gente;
 const html=`<div class="urna"><div class="contagem"><b>${votos}<small> de ${gente}</small></b><span>${gente?'votos':'ninguém conectado'}</span></div><button type="button" class="bt mini liso" id="sConvite">${ic('celular')}Convidar</button><button type="button" class="bt forte ${todos?'chama-atencao':''}" id="sRevelar" ${d?'':'disabled'}>${todos?'Todos votaram: revelar':'Encerrar e revelar'}</button></div>`;
 if(el.dataset.html!==html||!el.firstChild){el.dataset.html=html;const f=document.activeElement?.id;el.innerHTML=html;if(f==='sRevelar')$('#sRevelar').focus()}
 t.forEach((x,i)=>{const c=$(`#jPlacar .chip:nth-child(${i+1}) small`);if(c)c.textContent=`${x.voted} de ${x.registered} votaram`});
}
async function revelar(){
 if(encerrando||X.R.fase!=='votando')return;encerrando=true;const minha=rodada;
 try{const r=await post('close-vote',{round:minha});if(minha!==rodada)return;clearInterval(vigia);X.corrigirVotos(r.results||[])}
 catch(e){encerrando=false;avisar(e.message==='paused'?'A votação está pausada.':'Não consegui encerrar a votação. Tente de novo.')}
}
document.addEventListener('click',e=>{if(e.target.closest('#sRevelar'))revelar();if(e.target.closest('#sConvite')){X.pausar(true);mostrarEndereco()}});
function pausar(v){if(rodada)comando('pause',{round:rodada,paused:v}).catch(()=>{})}
function encerrar(){const r=rodada;clearInterval(vigia);rodada='';nova=true;if(ligado&&r)comando('stop',{round:r}).catch(()=>{})}
CC.sala={pronta:()=>ligado,testar,lobby,abrirRodada,pausar,encerrar,mostrarEndereco,revelar,qr,get rodada(){return rodada}};
})();
