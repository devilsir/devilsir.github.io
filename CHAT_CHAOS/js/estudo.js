/* CHAT CHAOS · cartas e dicionário: gírias (com a coleção), palavras e frases, com voz. */
(()=>{
'use strict';
const {$,esc,segmento,abrir}=CC,A=CC.arte,ic=A.icone;
const limpo=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let aba='giria',cat='todas',busca='',voltar=null,mostrar=120;
const CATS=[['todas','Todas'],['conversa','Conversa'],['jogos','Jogos'],['redes','Redes sociais'],['lives','Lives e fóruns'],['internet','Internet']];
const PALAVRAS=Object.entries(CC.palavras).map(([w,s])=>({w,s,k:limpo(w+' '+s.map(x=>x[0]).join(' '))})).sort((a,b)=>a.w.localeCompare(b.w,'en'));
const GIRIAS=CC.girias.map(g=>({g,k:limpo([g.t,g.en,g.pt,g.d].join(' '))}));
const FRASES=CC.frases.map((f,i)=>({f,i,k:limpo(f.slice(0,2).join(' '))}));
const estrelas=n=>`<span class="estrelas" role="img" aria-label="${n} de 3 estrelas">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
/* quem começa com o termo buscado aparece primeiro */
const filtrar=(l,nome)=>{const b=limpo(busca);if(!b)return l;return l.filter(x=>x.k.includes(b)).sort((x,y)=>limpo(nome(y)).startsWith(b)-limpo(nome(x)).startsWith(b))};

function abrirEstudo(v){voltar=v;busca='';$('#eBusca').value='';mostrar=120;desenhar();CC.ir('estudo',2)}
function desenhar(){
 $('#eAbas').innerHTML=segmento('aba',[['giria',`Gírias`],['palavra','Palavras'],['frase','Frases']],aba,'O que ver');
 const f=$('#eFiltros'),l=$('#eLista');
 if(aba==='giria'){
  const r=filtrar(GIRIAS,x=>x.g.t).filter(x=>cat==='todas'||cat==='minhas'&&CC.nivelCarta(x.g.t)||x.g.cat===cat),tem=CC.totalCartas();
  f.innerHTML=`<p><b>${tem} de ${CC.girias.length}</b> cartas conquistadas</p><div class="fichas">${[...CATS,['minhas','Conquistadas']].map(([v,t])=>`<button type="button" data-cat="${v}" aria-pressed="${cat===v}">${t}</button>`).join('')}</div>`;
  l.className='lista-estudo cartas';
  l.innerHTML=r.map(({g})=>{const n=CC.nivelCarta(g.t);return `<button type="button" class="carta ${n?'':'falta'} n${n}" data-verbete="${esc(g.t)}" aria-label="${esc(g.t)}: ${esc(g.pt)}. ${n?n+' de 3 estrelas':'ainda não conquistada'}">${A.carta(g)}<b>${esc(g.t)}</b><small>${esc(g.pt)}</small>${n?estrelas(n):''}</button>`}).join('');
 }else if(aba==='palavra'){
  const r=filtrar(PALAVRAS,x=>x.w);f.innerHTML=`<p><b>${r.length}</b> palavras${busca?' encontradas':' com exemplo e pronúncia'}</p>`;l.className='lista-estudo linhas';
  l.innerHTML=r.slice(0,mostrar).map(x=>`<button type="button" data-palavra="${esc(x.w)}"><b lang="en">${esc(x.w)}</b><small>${esc(x.s.map(s=>s[0]).join(' · '))}</small></button>`).join('')+(r.length>mostrar?`<button type="button" class="mais" id="eMais">Mostrar mais ${Math.min(120,r.length-mostrar)}</button>`:'');
 }else{
  const r=filtrar(FRASES,x=>x.f[0]);f.innerHTML=`<p><b>${r.length}</b> frases${busca?' encontradas':' prontas para usar'}</p>`;l.className='lista-estudo linhas frases';
  l.innerHTML=r.map(x=>`<button type="button" data-frase="${x.i}"><b lang="en">${esc(x.f[0])}</b><small>${esc(x.f[1])}</small></button>`).join('');
 }
 if(!l.innerHTML)l.innerHTML=`<p class="vazio">Nada encontrado para “${esc(busca)}”. Tente outra palavra, em inglês ou português.</p>`;
}
const som=(texto,lingua,t='Ouvir')=>`<button type="button" class="ouvir" data-voz="${esc(texto)}" data-lingua="${lingua}">${ic('som')}${t}</button>`;
const exemplo=(en,pt)=>en?`<div class="exemplo"><p lang="en">${esc(en)}</p><p>${esc(pt)}</p><div>${som(en,'en-US')}<button type="button" class="ouvir" data-voz="${esc(en)}" data-lingua="en-US" data-devagar="1">${ic('lento')}Devagar</button></div></div>`:'';
function verbete(tipo,chave){
 let h='';
 if(tipo==='giria'){
  const g=CC.achar(chave);if(!g)return;const n=CC.nivelCarta(g.t);
  h=`<div class="arte ${n?'':'falta'}">${A.carta(g)}</div><div class="cabeca"><h2 id="tVerbete" lang="en">${esc(g.t)}</h2>${som(g.en&&!g.en.includes('/')&&g.en.length<40&&/^[A-Z0-9/;]+$/.test(g.t)?g.en:g.t,'en-US','Ouvir')}</div>${g.en?`<p class="extenso" lang="en">${esc(g.en)}</p>`:''}<p class="sentido">${esc(g.pt)}</p>${g.d&&limpo(g.d)!==limpo(g.pt)?`<p>${esc(g.d)}</p>`:''}${g.s?g.s.map(s=>`<h3>${esc(s[0])}</h3>${exemplo(s[1],s[2])}`).join(''):exemplo(g.ex,g.tr)}<p class="estado">${n?estrelas(n)+` ${n<3?'Acerte de novo para ganhar mais estrelas.':'Você domina esta gíria.'}`:'Acerte uma pergunta com esta gíria para conquistar a carta.'}</p>`;
 }else if(tipo==='palavra'){const s=CC.palavras[chave];if(!s)return;h=`<div class="cabeca"><h2 id="tVerbete" lang="en">${esc(chave)}</h2>${som(chave,'en-US')}</div>${s.map(x=>`<h3>${esc(x[0])}</h3>${exemplo(x[1],x[2])}`).join('')}`}
 else{const f=CC.frases[+chave];if(!f)return;h=`<div class="cabeca"><h2 id="tVerbete" lang="en">${esc(f[0])}</h2>${som(f[0],'en-US')}</div><p class="sentido">${esc(f[1])}</p>${exemplo(f[2],f[3])}`}
 $('#xVerbete').innerHTML=h;const d=abrir('d-verbete');d.scrollTop=0;
}
$('#d-verbete').addEventListener('close',CC.calar);
document.addEventListener('click',e=>{
 const q=s=>e.target.closest(s);let b;
 if(b=q('[data-voz]'))return CC.falar(b.dataset.voz,b.dataset.lingua,!!b.dataset.devagar);
 if(b=q('[data-palavra]'))return verbete('palavra',b.dataset.palavra);
 if(b=q('[data-frase]'))return verbete('frase',b.dataset.frase);
 if(b=q('[data-cat]')){cat=b.dataset.cat;desenhar();$(`[data-cat="${cat}"]`).focus();return}
 if(b=q('[data-seg="aba"]')){aba=b.dataset.v;mostrar=120;desenhar();$('#eLista').scrollTop=0;$(`[data-seg="aba"][data-v="${aba}"]`).focus();return}
 if(q('#eMais')){mostrar+=120;desenhar();return}
 if(q('#eVoltar'))(voltar||CC.tela.inicio)();
});
let espera=0;$('#eBusca').addEventListener('input',e=>{busca=e.target.value;mostrar=120;clearTimeout(espera);espera=setTimeout(desenhar,90)});
CC.estudo={abrir:abrirEstudo,verbete};
})();
