/* CHAT CHAOS · regras da partida. Não desenha nada: muda o estado J e avisa CC.tela. */
(()=>{
'use strict';
const {op,guardar,embaralhar,tocar}=CC;
const CHAVE='chatChaos.partida.v1';
const NIVEIS={facil:{nome:'Fácil',xp:1,pista:0},medio:{nome:'Médio',xp:1.1,pista:15},dificil:{nome:'Difícil',xp:1.25,pista:35}};
const PODERES={
 meio:{nome:'50/50',icone:'meio',texto:'Tira duas alternativas erradas'},
 congela:{nome:'Congelar',icone:'floco',texto:'Para o relógio nesta pergunta'},
 dobro:{nome:'Em dobro',icone:'dobro',texto:'O próximo acerto vale o dobro'},
 chance:{nome:'2ª chance',icone:'chance',texto:'Pode errar uma vez'}
};
const SURPRESAS={dobro:'Rodada em dobro: o acerto vale 2× XP',tempo:'Chat lento: 15 segundos a mais',poder:'Caiu um pacote: quem acertar ganha um poder'};
const MUNDO_CHEFE=4,RAPIDA=9;
let J=null;
/* da pergunta que está na tela; nada disto vai para o arquivo salvo */
let R={fase:'nada',pausado:false};
const relogio={total:0,resta:0,fim:0,id:0};

const equipe=()=>J.equipes[J.vez];
const item=()=>J.fila[J.i];
const chefe=()=>J.mundo===MUNDO_CHEFE;
const naoSala=()=>J.resposta==='turnos';
const multiplo=(n,m,f=Math.round)=>Math.max(m,f(n/m)*m);
function recarregar(t){const h=t.heroi;t.poderes={meio:1+(h==='pixel'),congela:J.tempo?1:0,dobro:1+(h==='glitch'),chance:1+(h==='raccoon')};t.guarda=h==='byte'}

function nova(modo){
 const n=op.equipes;
 J={v:1,modo,resposta:op.resposta,nivel:op.nivel,tempo:op.tempo,poderes:op.poderes&&op.resposta!=='votacao',surpresas:op.surpresas&&op.resposta!=='votacao',revisao:op.revisao,porEquipe:op.porEquipe,
  equipes:Array.from({length:n},(_,i)=>({nome:(op.nomes[i]||'').trim()||`Equipe ${i+1}`,heroi:op.herois[i],xp:0,seq:0,melhor:0,certas:0,feitas:0,cartas:[]})),
  mundo:-1,vez:0,fila:[],i:0,feitos:[false,false,false,false],usadas:[],chefe:null,historia:[],jogado:0,venceu:false};
 J.equipes.forEach(recarregar);
 if(modo==='rapida')montarFila(RAPIDA,null,multiplo(op.questoes,n,Math.ceil));
}
const novoItem=id=>({id,ordem:embaralhar([0,1,2,3])});
function montarFila(mundo,zona,n){
 J.mundo=mundo;J.i=0;J.fila=CC.sortear(zona,n,J.nivel,J.usadas.slice(-120)).map(novoItem);J.usadas.push(...J.fila.map(f=>f.id));
 if(J.surpresas)J.fila.forEach((f,k)=>{if(k&&Math.random()<.18)f.ev=embaralhar(['dobro',...(J.tempo?['tempo']:[]),...(J.poderes?['poder']:[])])[0]});
}
function entrarMundo(z){
 J.equipes.forEach(recarregar);
 if(z===MUNDO_CHEFE){const max=J.equipes.length===4?8:J.equipes.length===1?5:6;J.mundo=MUNDO_CHEFE;J.i=0;J.chefe={hp:max,max};J.fila=embaralhar([...CC.chefao.keys()]).map(k=>novoItem('b'+k))}
 else montarFila(z,z,multiplo(10,J.equipes.length));
 mostrar();
}
function mostrar(){
 pararRelogio();
 if(chefe()){if(J.chefe.hp<=0)return terminar();if(J.i>=J.fila.length)J.fila.push(...embaralhar([...CC.chefao.keys()]).map(k=>novoItem('b'+k)))}
 else if(J.i>=J.fila.length)return fimDoMundo();
 const f=item(),q=CC.questao(f.id);
 if(!q){J.fila.splice(J.i,1);return mostrar()}      /* questão apagada pelo professor no meio da partida */
 R={fase:'respondendo',pausado:false,q,f,op:f.ordem.map(k=>q.op[k]),certa:f.ordem.indexOf(q.c),dobro:false,congelado:false,chance:false,fora:[],pista:false};
 if(!chefe())CC.marcarVista(f.id);
 if(J.nivel==='facil')R.pista=true;
 salvar();
 if(J.resposta==='turnos')CC.tela.pergunta(),ligarRelogio();
 else{R.fase=J.resposta==='buzina'?'buzina':'votando';CC.tela.pergunta();CC.sala.abrirRodada()}
}
/* ---------- relógio com prazo real: pausa não perde nem ganha tempo ---------- */
function ligarRelogio(){
 if(!J.tempo){relogio.total=0;return}
 relogio.total=relogio.resta=(J.tempo+(equipe().heroi==='ghost'?10:0)+(R.f.ev==='tempo'?15:0))*1000;seguirRelogio();
}
function seguirRelogio(){
 clearInterval(relogio.id);if(!relogio.total||R.congelado||R.fase!=='respondendo'||R.pausado)return;
 relogio.fim=performance.now()+relogio.resta;let ultimo=Math.ceil(relogio.resta/1000);
 relogio.id=setInterval(()=>{relogio.resta=Math.max(0,relogio.fim-performance.now());const s=Math.ceil(relogio.resta/1000);if(s!==ultimo){ultimo=s;if(s<=5&&s>0)tocar('tique')}CC.tela.relogio();if(relogio.resta<=0){pararRelogio();responder(-1)}},100);
 CC.tela.relogio();
}
function pararRelogio(){if(relogio.id){clearInterval(relogio.id);relogio.id=0;relogio.resta=Math.max(0,relogio.fim-performance.now())}}
function pausar(v){if(R.pausado===v)return;R.pausado=v;if(v)pararRelogio();else seguirRelogio();if(!naoSala())CC.sala.pausar(v)}

/* ---------- ajudas ---------- */
function usarPoder(p){
 const t=equipe();if(R.fase!=='respondendo'||R.pausado||!J.poderes||!t.poderes[p])return false;
 if(p==='meio'){if(R.fora.length>=2)return false;const err=embaralhar([0,1,2,3].filter(k=>k!==R.certa&&!R.fora.includes(k)));R.fora.push(...err.slice(0,2))}
 if(p==='congela'){if(R.congelado||!relogio.total)return false;pararRelogio();R.congelado=true}
 if(p==='dobro'){if(R.dobro)return false;R.dobro=true}
 if(p==='chance'){if(R.chance)return false;R.chance=true}
 t.poderes[p]--;tocar('poder');salvar();CC.tela.ajudas();return true;
}
function usarPista(){if(R.pista||!['respondendo','buzina'].includes(R.fase))return;R.pista=true;R.pistaPaga=true;CC.tela.pistas()}

/* ---------- respostas ---------- */
function pontos(t,{comTempo=true}={}){
 let x=chefe()?200:100;
 if(comTempo&&relogio.total&&!chefe())x+=Math.round(50*relogio.resta/relogio.total);
 if(t.seq>=3)x+=50;
 x*=NIVEIS[J.nivel].xp;if(R.dobro)x*=2;if(R.f.ev==='dobro')x*=2;if(t.heroi==='nova')x*=1.1;if(R.f.rev)x*=.5;
 return Math.max(10,Math.round(x)-(R.pistaPaga?NIVEIS[J.nivel].pista:0));
}
function anotar(i,ok){J.historia.push({e:i,g:chefe()?'Chefão: '+CC.termosEm(R.q.chat).map(g=>g.t).slice(0,4).join(', '):R.q.g||R.q.p.slice(0,40),t:chefe()?'':R.q.g||'',z:chefe()?4:R.q.z,ok,rev:!!R.f.rev,em:Date.now()})}
function cartasDoAcerto(t){
 const l=(chefe()?CC.termosEm(R.q.chat):[CC.achar(R.q.g)]).filter(Boolean).map(g=>CC.ganharCarta(g.t)).filter(Boolean);
 l.forEach(c=>{if(!t.cartas.includes(c.g.t))t.cartas.push(c.g.t)});return l;
}
/* o erro volta uma vez, na vez da mesma equipe e no lugar de outra pergunta: a partida não fica mais longa nem injusta */
function agendarRevisao(){
 if(!J.revisao||R.f.rev||chefe())return false;
 const n=J.resposta==='turnos'?J.equipes.length:3;
 for(const salto of [n*2,n]){const k=J.i+salto;if(k<J.fila.length&&!J.fila[k].rev){J.fila[k]={...novoItem(R.f.id),rev:true};return true}}
 return false;
}
function baterNoChefe(){const antes=faseChefe();J.chefe.hp=Math.max(0,J.chefe.hp-(R.dobro?2:1));return faseChefe()!==antes&&J.chefe.hp>0}
const faseChefe=()=>{const p=J.chefe.hp/J.chefe.max;return p<=0?0:p<=.34?3:p<=.67?2:1};
function responder(k){
 if(R.fase!=='respondendo'||R.pausado||R.fora.includes(k))return;
 const t=equipe(),ok=k===R.certa;
 if(!ok&&k>=0&&R.chance&&!R.usouChance){R.usouChance=true;R.fora.push(k);tocar('errado');if(relogio.total&&!R.congelado){pararRelogio();relogio.resta=Math.max(relogio.resta,8000);seguirRelogio()}CC.tela.quase(k);return}
 pararRelogio();R.fase='corrigida';J.jogado+=relogio.total?Math.min(J.tempo*1000,relogio.total-relogio.resta):20000;
 t.feitas++;let ganho=0,cartas=[],poder=null,revisar=false,fase=false,guardou=false;
 if(ok){
  t.certas++;t.seq++;t.melhor=Math.max(t.melhor,t.seq);ganho=pontos(t);t.xp+=ganho;cartas=cartasDoAcerto(t);
  if(R.f.ev==='poder'&&J.poderes){poder=embaralhar(Object.keys(PODERES).filter(p=>p!=='congela'||J.tempo))[0];t.poderes[poder]++}
  if(chefe())fase=baterNoChefe();
  tocar(chefe()?'golpe':'certo');if(cartas.some(c=>c.nova))tocar('carta');
 }else{
  if(t.guarda){t.guarda=false;guardou=t.seq>0}else t.seq=0;
  if(chefe()){ganho=-Math.min(50,t.xp);t.xp+=ganho}
  revisar=agendarRevisao();tocar(chefe()?'rugido':'errado');
 }
 anotar(J.vez,ok);J.respondida=true;salvar();
 CC.tela.correcao({ok,escolha:k,ganho,cartas,poder,revisar,fase,guardou});
}
/* votação: todas as equipes respondem à mesma pergunta */
function corrigirVotos(resultados){
 if(R.fase==='corrigida')return;R.fase='corrigida';let algum=false,erro=false,fase=false;const linhas=[],cartas=[];
 for(const r of resultados){const t=J.equipes[r.teamIndex];if(!t)continue;const votou=Number.isInteger(r.choice),ok=votou&&r.choice===R.certa;let ganho=0;
  if(votou||r.tie){t.feitas++;if(ok){t.certas++;t.seq++;t.melhor=Math.max(t.melhor,t.seq);ganho=pontos(t,{comTempo:false});t.xp+=ganho;algum=true}else{if(t.guarda)t.guarda=false;else t.seq=0;erro=true}anotar(r.teamIndex,ok)}
  linhas.push({...r,ok,ganho})}
 if(algum){for(const l of linhas)if(l.ok)cartas.push(...cartasDoAcerto(J.equipes[l.teamIndex]));if(chefe())fase=baterNoChefe()}
 const revisar=erro&&agendarRevisao();J.jogado+=20000;J.respondida=true;salvar();
 tocar(algum?(chefe()?'golpe':'certo'):'errado');CC.tela.correcao({ok:algum,votos:linhas,cartas:cartas.filter((c,i)=>cartas.findIndex(x=>x.g===c.g)===i),revisar,fase});
}
/* buzina: quem apertou primeiro responde */
function quemBuzinou(i){if(R.fase!=='buzina')return;J.vez=i;R.fase='respondendo';tocar('buzina');CC.tela.pergunta();ligarRelogio()}
function semSala(){J.resposta='turnos';J.poderes=op.poderes;R.fase='respondendo';salvar();CC.tela.pergunta();ligarRelogio()}

function avancar(){
 if(R.fase!=='corrigida')return;J.respondida=false;J.i++;if(J.resposta==='turnos')J.vez=(J.vez+1)%J.equipes.length;mostrar();
}
function fimDoMundo(){
 if(J.mundo===RAPIDA)return terminar();
 J.feitos[J.mundo]=true;J.mundo=-1;R={fase:'nada',pausado:false};salvar();CC.tela.mapa(true);
}
function terminar(){J.venceu=J.mundo===MUNDO_CHEFE;R={fase:'fim',pausado:false};guardar.apagar(CHAVE);if(!naoSala())CC.sala.encerrar();tocar('vitoria');CC.tela.fim()}
function sair(){pararRelogio();if(!naoSala())CC.sala.encerrar();R={fase:'nada',pausado:false};CC.calar()}

/* ---------- guardar e retomar ---------- */
function salvar(){if(J)guardar.gravar(CHAVE,J)}
function salva(){
 const s=guardar.ler(CHAVE);if(!s||s.v!==1||!Array.isArray(s.equipes)||!s.equipes.length||!Array.isArray(s.fila)||!Array.isArray(s.feitos))return null;
 return s;
}
function retomar(){
 const s=salva();if(!s)return false;J=s;if(J.resposta!=='turnos'&&!CC.sala.pronta())J.resposta='turnos';
 if(J.respondida){J.respondida=false;J.i++;if(J.resposta==='turnos')J.vez=(J.vez+1)%J.equipes.length}
 return true;
}
CC.partida={NIVEIS,PODERES,SURPRESAS,MUNDO_CHEFE,RAPIDA,get J(){return J},get R(){return R},relogio,equipe,chefe,faseChefe,nova,entrarMundo,mostrar,pausar,usarPoder,usarPista,responder,corrigirVotos,quemBuzinou,semSala,avancar,sair,salva,retomar,esquecer:()=>guardar.apagar(CHAVE)};
})();
