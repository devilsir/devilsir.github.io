import {preparar,grafico,renderizar,iniciarVisual} from './visual.js';
import {THREE as T,OrbitControls} from './three-atlas.js';
import {V,vet,grupo,soltar,sat} from './formas.js';
import {catalogo,montar,explicacao as guiaRepro} from './aulas.js';
import {camadas,ehCamada,lerCamada,montarCamadas} from './camadas.js';
import {fisiologia,ehFisio,lerFisio,montarFisio} from './fisio.js';
import {sistemas} from './sistemas.js';
import {estudio,luzFios,poeira,desfoque} from './luz.js';
import {criarTransicao} from './transicao.js';
import {vida,semMovimento,opcaoMovimento} from './vida.js';
const explicacao=(k,m,t)=>ehCamada(k)?lerCamada(k):ehFisio(k)?lerFisio(k,t):guiaRepro(k,m,t);
const area=k=>ehCamada(k)?'camadas':ehFisio(k)?'fisio':'repro';
const opcoes=(sx,k)=>ehCamada(k)?camadas:ehFisio(k)?fisiologia:catalogo[sx];
let subsistema=0,pausarPorEtapa=false;
let selecionadas=[],combinando=false,camadasGuardadas=['roupa'];
const ultima={camadas:'roupa',fisio:'respirar',repro:''};
const $=id=>document.getElementById(id);
const icones={
  camisa:'M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3c0 4-8 4-8 0Z',
  forca:'M3 13v-3l3-7 5 1-1 3H8L7 12q5-3 8 1c1-6 8-4 6 2-3 6-12 7-18 2Z',
  osso:'M5 13 13 5a3 3 0 0 1 6-1 3 3 0 1 1 0 6l-8 8a3 3 0 0 1-6 1 3 3 0 0 1 0-6Z',
  orgaos:'M9 2v6c-7 1-6 10-1 11s11-3 11-8c0-5-5-6-6-3V2M4 22q0-6 5-6',
  agua:'M12 2c-4 7-7 10-7 13a7 7 0 0 0 14 0c0-3-3-6-7-13ZM8 15q0 3 3 3',
  comida:'M3 3v5q3 5 6 0V3M6 3v18M19 21V3q-6 3-5 11h5',
  ar:'M12 2v8m-5-3C2 9 1 20 4 20s6-2 6-6V8Q10 5 7 7Zm10 0c5 2 6 13 3 13s-6-2-6-6V8q0-3 3-1ZM8 13l4-4 4 4',
  corpo:'M9.4 4a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M5 10l4.5-1.6 2.5.8 2.5-.8L19 10l2 5m-15-5-3 5m6-3 1 4-2 6m7-10-1 4 2 6',
  folha:'M12 2C5 6 2 15 12 22 22 15 19 6 12 2ZM12 7c-4 4-2 9 0 11 2-2 4-7 0-11Z',
  utero:'M8 9c3-3 5-3 8 0l-1 4-2 3v5h-2v-5l-2-3ZM8 9C1-1-1 7 4 11M16 9C23-1 25 7 20 11M2 13a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 13a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  mama:'M12 21V7m0 11-6-4m6 1 5-4M12 9 8 5m4 7 5-5M5 11a3 3 0 1 0 0 6 3 3 0 1 0 0-6M5 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  ovo:'M17 12a7 9-18 1 1-5-9m1 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 3a2.4 2.4 0 1 1-2 4 2.4 2.4 0 0 1 2-4',
  feto:'M20 12a8 10 0 1 1-16 0 8 10 0 1 1 16 0M14 8a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 1 1 5.4 0M14 10c5 3 1 11-5 7l1-3 3 1-2-3',
  rede:'M8 21V10c-7-6 0-9 4-6 4-3 11 0 4 6v11M12 9v10M2 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  pulso:'M1 12h5l3-8 5 16 3-8h6',
  anterior:'M18 5 9 12l9 7ZM6 5v14',seguinte:'M6 5l9 7-9 7ZM18 5v14',
  play:'M7 4 20 12 7 20Z',pausa:'M6 4h4v16H6ZM14 4h4v16h-4Z'
};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icones[n]+'"/></svg>';
const canvas=$('tela'),palco=$('palco'),corpoPagina=document.body;
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
let nitidez=Math.min(1.6,devicePixelRatio);
renderer.setPixelRatio(nitidez);
renderer.outputColorSpace=T.SRGBColorSpace;
const FOV=24,LONGE=1/(2*Math.tan(FOV*Math.PI/360));
const cena=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,10,9000);
const ctl=new OrbitControls(cam,canvas);
ctl.enableDamping=true;ctl.dampingFactor=.085;ctl.rotateSpeed=.82;ctl.zoomSpeed=.9;
ctl.zoomToCursor=true;ctl.screenSpacePanning=true;
const luzes=estudio(renderer,cena),po=poeira(cena),fundoMicro=desfoque(cena),transicao=criarTransicao(canvas);
const svgNS='http://www.w3.org/2000/svg';
let sexo='',id='',modo=0,relogio=0,rodando=false,vel=1,dur=0,seq=0,ativo=null,raiz=null,precisa=true,guia=true,camFixa=true,ultimaEtapa=-1,antes=0;
let nomes=true,inicio=null,guiada=true,sequencia=false,aSeguir=0,prova=null,vivo=!semMovimento(),tempoVivo=0,ultimoVivo=0,custoPasso=0;
let w=0,h=0,voo=null,filme=null;
const desenhar=()=>{precisa=true;guia=true};
ctl.addEventListener('change',desenhar);
ctl.addEventListener('start',()=>{$('dica').hidden=true;voo=null});

// ---- câmera ----
const eixoY=V(0,1,0),suave=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function poseAlvo(){
  const v=ativo.cameraAtual(),largura=w/h;
  const folga=nomes&&!filme&&w<645?({pelve:modo===1?1.18:1.28,vulva:modo===0?1:1.19,interno:1.15,erecao:modo===1?1.26:1.15,ovulacao:1.28,gestacao:1.14,mamas:1.12}[id]||1):1;
  const alt=Math.max(v.altura,folga*v.largura/largura)*1.06;
  const p={alvo:v.alvo.clone(),dir:v.dir.clone(),up:v.up,dist:alt*LONGE};
  if(filme){
    const amplo=area(id)==='camadas'?.42:.15;
    p.dir.applyAxisAngle(eixoY,amplo*Math.sin(filme.t*.17));p.dir.y+=.05*Math.sin(filme.t*.11);p.dir.normalize();
    p.dist*=1-.05*Math.sin(filme.t*.13);
  }
  return p;
}
const poseAtual=()=>{const o=cam.position.clone().sub(ctl.target),dist=o.length()||1;return {alvo:ctl.target.clone(),dir:o.divideScalar(dist),up:cam.up.clone(),dist}};
function profundidade(){
  const d=cam.position.distanceTo(ctl.target),perto=Math.max(.2,d*.035);
  if(Math.abs(cam.near/perto-1)>.04){cam.near=perto;cam.far=d*1.5+6500;cam.updateProjectionMatrix()}
}
function aplicar(p){
  cam.up.copy(p.up);cam.position.copy(p.alvo).addScaledVector(p.dir,p.dist);ctl.target.copy(p.alvo);cam.lookAt(ctl.target);
  ctl.minDistance=p.dist/7.5;ctl.maxDistance=p.dist/.36;
  profundidade();cam.updateMatrixWorld(true);desenhar();
}
function entrePoses(a,b,k){
  const A=new T.Spherical().setFromVector3(a.dir),B=new T.Spherical().setFromVector3(b.dir),d=B.theta-A.theta;
  const theta=A.theta+Math.atan2(Math.sin(d),Math.cos(d))*k,phi=A.phi+(B.phi-A.phi)*k;
  return {alvo:a.alvo.clone().lerp(b.alvo,k),dir:V().setFromSphericalCoords(1,phi,theta),up:b.up,dist:Math.exp(Math.log(a.dist)*(1-k)+Math.log(b.dist)*k)};
}
// nas vistas ampliadas o fundo ganha células fora de foco
function situarFundo(){
  const v=ativo.cameraAtual(),alto=Math.max(v.altura,v.largura*h/w),micro=area(id)!=='camadas'&&alto<330;
  fundoMicro.objeto.visible=micro;
  if(micro){fundoMicro.situar(v,alto);fundoMicro.uniformes.forca.value=.036*(1-.45*sat((alto-150)/180))}
}
function voar(ms,de=poseAtual()){
  const b=ativo.cameraAtual();
  if(semMovimento()||de.up.distanceTo(b.up)>.01||document.hidden){voo=null;aplicar(poseAlvo());return}
  voo={de,ms,inicio:0};camFixa=true;limparTags();desenhar();
}
function enquadrar(forcar=false,ms=0){
  if(!ativo||!w||!h||(!forcar&&!camFixa))return;
  camFixa=true;situarFundo();
  if(ms)voar(ms);else if(!voo)aplicar(poseAlvo());
}
function tamanho(){
  w=palco.clientWidth;h=palco.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);$('guias').setAttribute('viewBox','0 0 '+w+' '+h);
  cam.aspect=w/h;cam.updateProjectionMatrix();luzFios.altura.value=canvas.height;limparTags();
  if(transicao.ativa)transicao.descartar();
  if(camFixa)enquadrar();
  desenhar();
}
new ResizeObserver(tamanho).observe(palco);
window.addEventListener('resize',()=>{if(ativo)reservarLeitura()});

// ---- linha do tempo ----
function botaoPlay(){
  $('play').innerHTML=svg(rodando?'pausa':'play');
  $('play').setAttribute('aria-label',rodando?'Pausar':relogio===1?'Reproduzir de novo':'Reproduzir');
  $('play').title=$('play').getAttribute('aria-label');
}
// comprimento médio do embrião e do feto (cm): cabeça às nádegas até 16 semanas, cabeça aos pés depois
const medidas=[[4,.1],[6,.5],[8,1.6],[10,3.1],[12,5.4],[16,11.6],[20,25.6],[24,30],[28,37.6],[32,42.4],[36,47.4],[40,51.2]];
function tamanhoFetal(w){
  if(w>=16&&w<20)return 'cresce rápido';
  const i=Math.max(1,medidas.findIndex(([a])=>a>=w)),[a,b]=medidas[i-1],[c,d]=medidas[i],v=b+(d-b)*sat((w-a)/(c-a));
  return '≈ '+(v<3?v.toFixed(1).replace('.',','):Math.round(v))+' cm';
}
const textoTempo=t=>id==='gestacao'?Math.round(4+36*t)+'ª sem. · '+tamanhoFetal(4+36*t):id==='menstrual'?'Dia '+Math.min(28,1+Math.floor(28*t))+' de 28':Math.floor(dur*t)+' / '+dur+' s';
function posicao(t,pausa=false){
  if(!ativo)return;
  relogio=sat(t);
  if(pausa||t>=1&&!filme){
    if(!pausa&&rodando&&sequencia)aSeguir=performance.now()+2600;
    rodando=false;botaoPlay();
  }
  if(relogio<1&&aSeguir)cancelarSeguinte();
  ativo.animar(relogio);
  grafico(relogio);
  if((id==='gestacao'&&modo===0||ativo.seguir)&&camFixa&&!voo)enquadrar();
  const v=explicacao(id,modo,relogio);
  if(dur){
    $('tempo').value=Math.round(relogio*1000);
    $('numero').textContent=textoTempo(relogio);
    $('tempo').setAttribute('aria-valuetext',$('numero').textContent+' · '+v.titulo);
    for(const b of $('marcos').children){
      const a=Number(b.dataset.t),f=Number(b.dataset.fim);
      b.style.setProperty('--p',(100*sat((relogio-a)/(f-a))).toFixed(1)+'%');
      b.classList.toggle('agora',relogio>=a&&relogio<f);
    }
  }
  if(ultimaEtapa!==v.titulo){
    const primeira=ultimaEtapa===-1;ultimaEtapa=v.titulo;
    for(const b of document.querySelectorAll('#menu .etapas button'))b.setAttribute('aria-current',Number(b.dataset.i)===v.i);
    if(!primeira&&dur&&guiada&&camFixa&&!filme&&!prova){const m=direcao[id]?.[v.i]??modo;if(m!==modo)queueMicrotask(()=>mudarVista(m))}
    $('indice').textContent=dur?'Etapa '+(v.i+1)+' de '+v.lista.length:'Guia de leitura';
    $('etapa').textContent=v.titulo;$('texto').textContent=v.texto;
    for(const o of [$('info'),$('legenda')]){o.classList.remove('entra');void o.offsetWidth;o.classList.add('entra')}
    legendar(v);
  }
  desenhar();
}
function criarMarcadores(){
  $('marcos').replaceChildren();
  if(!dur)return;
  const lista=explicacao(id,modo,0).lista;
  lista.forEach(([t],i)=>{
    const b=document.createElement('i'),fim=lista[i+1]?.[0]??1;
    b.dataset.t=t;b.dataset.fim=fim;b.style.left=(t*100)+'%';b.style.width=((fim-t)*100)+'%';$('marcos').append(b);
  });
}
// reserva a altura da etapa mais longa: a cena não pode mudar de tamanho no meio da animação
function reservarLeitura(){
  const caixa=$('info'),t=$('etapa').textContent,x=$('texto').textContent;let maior=0;
  caixa.style.minHeight='';caixa.classList.remove('entra');
  const natural=getComputedStyle(caixa).minHeight;caixa.style.minHeight='0';
  for(const [,a,b] of dur?explicacao(id,modo,0).lista:[[0,t,x]]){$('etapa').textContent=a;$('texto').textContent=b;maior=Math.max(maior,caixa.offsetHeight)}
  $('etapa').textContent=t;$('texto').textContent=x;
  caixa.style.minHeight=Math.max(parseFloat(natural)||0,Math.min(maior,h?innerHeight*.24:150))+'px';
}
function irEtapa(passo){
  const v=explicacao(id,modo,relogio);
  const alvo=passo<0&&relogio-v.lista[v.i][0]>.03?v.i:v.i+passo;
  posicao(v.lista[Math.max(0,Math.min(v.lista.length-1,alvo))][0],true);
}
$('trilho').addEventListener('pointermove',e=>{
  const r=$('tempo').getBoundingClientRect(),t=sat((e.clientX-r.left)/r.width),v=explicacao(id,modo,t);
  $('espia').hidden=false;$('espia').textContent=v.titulo;
  $('espia').style.left=Math.max($('espia').offsetWidth/2,Math.min(r.width-$('espia').offsetWidth/2,t*r.width))+'px';
});
$('trilho').addEventListener('pointerleave',()=>{$('espia').hidden=true});

// ---- vistas ----
function fotografar(){
  if(document.hidden||semMovimento()||!raiz)return false;
  luzes.seguir(cam);renderizar(renderer,cena,cam);transicao.capturar();return true;
}
function mudarVista(indice,como='voo'){
  if(!ativo)return;
  if(prova)encerrarProva();
  const anterior=modo,mesmo=ativo.mesmoPalco?.(anterior,indice),b=anterior!==indice&&como==='voo';
  const foto=b&&!mesmo&&fotografar();
  modo=indice;ativo.mudar(modo);$('dica').hidden=true;limparTags();
  for(const [k,b] of [...$('modos').children].entries())b.setAttribute('aria-pressed',k===modo);
  const texto=ativo.nota?.()||(id==='erecao'&&modo!==2?'Vermelho · entrada arterial    /    Azul · saída venosa':id==='ovulacao'?'Ovócito ampliado · Duração ilustrativa':id==='gestacao'?'Idade gestacional · Crescimento ilustrativo':'Arraste para girar · Toque para identificar');
  preparar(id,modo,raiz,dur,texto);atualizarPraticar();fundoMicro.uniformes.pixels.value=canvas.height;
  posicao(relogio);
  if(como==='manter')desenhar();
  else if(b&&mesmo)enquadrar(true,filme?2900:1150);
  else{voo=null;enquadrar(true);if(foto)entrarEmCena()}
}
function entrarEmCena(){
  transicao.dissolver(760);
  const p=poseAlvo(),de={...p,dir:p.dir.clone().applyAxisAngle(eixoY,-.16),dist:p.dist*1.13};
  if(p.up.y>.9){aplicar(de);voar(1500,de)}
}
function trocarSistema(i){
  const [nome,temas]=sistemas[i];
  if(!temas.length){
    $('sistema').value=String(subsistema);
    abrir(sexo,sexo==='m'?'espermatozoides':'menstrual');return;
  }
  subsistema=i;
  if(id===temas[0]){menu(sexo,id);indicarSistema();return}
  abrir(sexo,temas[0]);
}
sistemas.forEach(([nome,temas],i)=>{
  const opt=new Option(nome,String(i));
  $('sistema').add(opt);
  const b=document.createElement('button');
  b.type='button';b.textContent=nome;b.onclick=()=>trocarSistema(i);b.dataset.sistema=i;
  $('atalhos').append(b);
});
$('sistema').onchange=e=>trocarSistema(Number(e.target.value));
$('pausaAuto').onclick=()=>{
  pausarPorEtapa=!pausarPorEtapa;
  $('pausaAuto').setAttribute('aria-pressed',pausarPorEtapa);
  if(pausarPorEtapa&&rodando){rodando=false;botaoPlay()}
};
const tons={camadas:'176 132 92',repro:'158 92 104',Respiratório:'70 128 150',Cardiovascular:'158 52 50',Digestório:'164 104 52',Urinário:'160 132 56',Excreção:'140 118 62',Endócrino:'84 136 118',Nervoso:'110 96 168',Muscular:'166 62 52',Tegumentar:'168 118 88'};
function indicarSistema(){
  const a=area(id),nome=a==='fisio'?sistemas[subsistema][0]:a==='camadas'?'Camadas':'Reprodução';
  $('secao').textContent=(sexo==='f'?'Feminino':'Masculino')+' · '+nome;
  const tom=tons[a==='fisio'?nome:a];
  corpoPagina.style.setProperty('--tom',tom);fundoMicro.uniformes.cor.value.setRGB(...tom.split(' ').map(v=>v/255),T.SRGBColorSpace);
}
function menu(sx,topico){
  const nav=$('menu');
  nav.replaceChildren();nav.dataset.grupo=sx;
  const abre=nome=>{const a=document.createElement('h2');a.textContent=nome;nav.append(a)};
  const a=area(topico);nav.dataset.area=a;corpoPagina.dataset.area=a;
  for(const b of document.querySelectorAll('button[data-area]'))b.setAttribute('aria-pressed',b.dataset.area===a);
  $('unir').hidden=a!=='camadas';$('isolada').hidden=!combinando;
  $('sistemas').hidden=a!=='fisio';
  $('pausaAuto').hidden=!dur;$('vivo').hidden=a!=='camadas';$('cinema').hidden=a==='repro'&&(!dur||topico==='erecao');
  $('guiada').hidden=!dur||!direcao[topico];$('sequencia').hidden=!dur;$('vivo').hidden=a!=='camadas'&&!['mamas','gestacao'].includes(topico);
  if(a==='fisio'){
    if(!sistemas[subsistema][1].includes(topico))subsistema=sistemas.findIndex(([,ts])=>ts[0]===topico);
    if(subsistema<0)subsistema=sistemas.findIndex(([,ts])=>ts.includes(topico));
    $('sistema').value=String(subsistema);
    for(const [i,b] of Array.from($('atalhos').children).entries())b.setAttribute('aria-pressed',i===subsistema);
    abre('Animações');
  }
  if(a==='camadas')abre('De fora para dentro');
  if(a==='repro')abre('Estruturas');
  let anim=false;
  const curtos={cardiaco:'Coração',circuito:'Circulação',glicemia:'Glicemia',cilios:'Muco e cílios',reflexo:'Reflexo',agua:'ADH e água',ureia:'Ureia',suor:'Suor',menstrual:'Ciclo',espermatozoides:'Gametas',respirar:'Respiração',movimento:'Movimento',urina:'Micção',filtrar:'Filtração',digerir:'Digestão',evacuar:'Evacuação',deglutir:'Deglutição',bile:'Bile',comer:'Comer',beber:'Beber',corpo:'Corpo',vulva:'Vulva',pelve:'Pelve',genitais:'Genitais',interno:'Órgãos',erecao:'Ereção'};
  const conteudos=a==='fisio'?sistemas[subsistema][1].map(k=>fisiologia.find(item=>item[0]===k)):opcoes(sx,topico);
  for(const [key,n,icone,mod,d] of conteudos){
    if(a==='repro'&&!anim&&d){abre('Animações');anim=true}
    const b=document.createElement('button');
    b.dataset.id=key;b.setAttribute('aria-current',key===topico);
    b.innerHTML=svg(icone)+'<span class="longo">'+n+'</span><span class="curto">'+(curtos[key]||n)+'</span>'+(d?'<i>'+d+' s</i>':'');
    if(a==='camadas')b.setAttribute('aria-pressed',selecionadas.includes(key));
    b.onclick=()=>escolher(key);
    nav.append(b);
    if(d&&key===topico){
      const ol=document.createElement('ol');ol.className='etapas';ol.setAttribute('aria-label','Etapas de '+n);
      explicacao(key,0,0).lista.forEach(([t,titulo],i)=>{
        const li=document.createElement('li'),e=document.createElement('button');
        e.type='button';e.dataset.i=i;e.textContent=titulo;e.setAttribute('aria-current',i===0);
        e.onclick=()=>{const toca=rodando;posicao(t+1e-4,true);if(toca){rodando=true;botaoPlay()}};
        li.append(e);ol.append(li);
      });
      nav.append(ol);
    }
  }
  for(const b of document.querySelectorAll('[data-sex]'))b.setAttribute('aria-pressed',b.dataset.sex===sx);
}
function escolher(key){
  if(area(id)==='camadas'&&combinando){
    const l=selecionadas.includes(key)?selecionadas.filter(x=>x!==key):[...selecionadas,key];
    if(l.length)abrir(sexo,l.at(-1),l);
  }else abrir(sexo,key);
}
// corpo inteiro com curva de cinema; nas animações, a curva neutra preserva o código de cores
const tomDaArea=a=>a==='camadas'?T.ACESFilmicToneMapping:T.NeutralToneMapping;
async function aquecer(r,aula){
  if(document.hidden)return;
  const antes=renderer.toneMapping;renderer.toneMapping=tomDaArea(aula);
  r.traverse(o=>{for(const k of ['map','alphaMap'])if(o.material?.[k])renderer.initTexture(o.material[k])});
  const pronto=renderer.compileAsync(r,cam,cena);renderer.toneMapping=antes;
  await Promise.race([pronto,new Promise(ok=>setTimeout(ok,4000))]);
}
const mesmaVista={Frente:'Corpo',Corpo:'Frente'};
async function abrir(sx,key,lista=null,opcao={}){
  if(sx===sexo&&key===id&&ativo&&!lista&&$('load').hidden){if(opcao.vista>=0&&opcao.vista!==modo)mudarVista(opcao.vista);return}
  const n=++seq;encerrarProva();cancelarSeguinte();
  const comparar=!!ativo&&sx!==sexo&&key===id&&area(id)!=='repro',mergulho=!!ativo&&ehCamada(id)&&ehCamada(key);
  const dados=opcoes(sx,key).find(e=>e[0]===key)||camadas[0];
  const nome=dados[0],aula=area(nome),itens=lista||[nome];
  const aviso=setTimeout(()=>{if(n===seq){$('load').hidden=false;$('load').textContent='Preparando o modelo…'}},260);
  $('dica').hidden=true;
  const r=new T.Group();
  try{
    const a=await (aula==='camadas'?montarCamadas(r,sx,nome,itens):aula==='fisio'?montarFisio(r,sx,nome):montar(r,sx,nome));
    if(n===seq){a.mudar(0);a.animar(0);await aquecer(r,aula)}
    if(n!==seq){soltar(r);return}
    let escolha=comparar?modo:0;
    if(mergulho){
      const vista=opcoes(sexo,id).find(e=>e[0]===id)[3][modo];
      escolha=dados[3].indexOf(vista);if(escolha<0)escolha=dados[3].indexOf(mesmaVista[vista]);
    }
    if(opcao.vista>=0)escolha=opcao.vista;
    const segue=(mergulho||comparar)&&escolha>=0;if(escolha<0)escolha=0;
    const tempoAnterior=comparar?relogio:0,emCurso=rodando,primeira=!ativo,foto=!primeira&&fotografar();
    rodando=false;limparTags();
    if(raiz)soltar(raiz);
    raiz=r;cena.add(r);
    ativo=a;sexo=sx;id=dados[0];dur=dados[4]||0;relogio=0;ultimaEtapa=-1;modo=escolha;
    selecionadas=itens;ultima[aula]=id;po.objeto.visible=aula==='camadas';
    if(aula==='camadas')camadasGuardadas=itens;else vida.folego.value=0;
    renderer.toneMapping=tomDaArea(aula);
    ativo.viver?.(tempoVivo);
    menu(sx,id);
    indicarSistema();
    $('titulo').textContent=itens.length>1?itens.length+' camadas':dados[1];$('modos').replaceChildren();
    dados[3].forEach((nome,i)=>{
      const b=document.createElement('button');b.textContent=nome;b.dataset.modo=i;b.onclick=()=>{if(dur&&i!==modo)definirGuiada(false);mudarVista(i)};$('modos').append(b);
    });
    $('timeline').hidden=!dur;criarMarcadores();
    relogio=tempoAnterior;
    rodando=!!dur&&(comparar?emCurso:!!filme||!pausarPorEtapa&&!semMovimento());
    clearTimeout(aviso);$('load').hidden=true;
    botaoPlay();if(!w)tamanho();
    mudarVista(escolha,segue?'manter':'corte');reservarLeitura();
    if(primeira)estrear();
    else if(foto){
      if(segue&&aula==='camadas'&&!comparar)varrerCorpo();
      else if(segue)transicao.dissolver(700);
      else entrarEmCena();
    }
    antes=performance.now();window.atlasPronto=true;
    try{history.replaceState(null,'','#'+sexo+'/'+id)}catch{}
  }catch(e){
    clearTimeout(aviso);
    if(n!==seq)return;
    $('load').hidden=false;$('load').textContent='Não foi possível carregar esta vista. Escolha outra e tente novamente.';console.error(e);
  }
}
function varrerCorpo(){
  const y=p=>sat(.5-.5*V(...p).project(cam).y),a=y([0,1720,40]),b=y([0,-20,40]);
  transicao.varrer(Math.max(0,Math.min(a,b)-.02),Math.min(1,Math.max(a,b)+.02),filme?1900:1250);
}
function estrear(){
  corpoPagina.classList.add('pronto');
  setTimeout(()=>$('abertura').remove(),1500);
  if(semMovimento()||document.hidden||!voltaPossivel())return;
  const p=poseAlvo(),de={...p,dir:p.dir.clone().applyAxisAngle(eixoY,-.75),dist:p.dist*1.42};
  aplicar(de);voar(2700,de);
}
const voltaPossivel=()=>ativo.cameraAtual().up.y>.9;

// ---- nomes ----
let bolhas=[];
function limparTags(){
  $('tags').replaceChildren();$('guias').replaceChildren();bolhas=[];
}
function criarTag(i){
  const label=document.createElement('span');label.setAttribute('role','listitem');
  const linha=document.createElementNS(svgNS,'polyline'),alvo=document.createElementNS(svgNS,'circle');
  alvo.setAttribute('r',w<570?2.2:2.8);
  for(const o of [label,linha,alvo])o.style.animationDelay=Math.min(.6,i*.07)+'s';
  $('guias').append(linha,alvo);$('tags').append(label);
  const b={label,linha,alvo,alt:0,larg:0};bolhas.push(b);
  if(prova){label.setAttribute('role','button');label.tabIndex=0;label.onclick=()=>responder(b,b.nome);label.onkeydown=e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();e.stopPropagation();responder(b,b.nome)}}}
  return b;
}
function mostrarTags(){
  if(!ativo||!nomes&&!prova||voo||filme||transicao.ativa||w<160||h<125){if(bolhas.length)limparTags();return}
  const pontos=ativo.marcas(relogio);
  if(bolhas.length!==pontos.length)limparTags();
  // ao girar, os nomes seguem o modelo e se apagam quando o ponto vai para o outro lado
  let forca=1;
  if(!camFixa){const a=poseAtual().dir.dot(ativo.cameraAtual().dir);forca=sat((a-.30)/.35)}
  $('tags').style.opacity=$('guias').style.opacity=forca;
  const listas=[[],[]];
  for(let i=0;i<pontos.length;i++){
    const {nome,p,lado}=pontos[i];
    const b=bolhas[i]||criarTag(i);
    if(b.label.textContent!==nome){b.label.textContent=nome;b.alt=0}
    if(!b.alt){b.label.hidden=false;b.alt=b.label.offsetHeight;b.larg=b.label.offsetWidth}
    const q=vet(p).clone().project(cam);
    const x=(q.x+1)*w/2,y=(1-q.y)*h/2;
    const some=x<0||x>w||y<0||y>h||forca<.02;
    b.label.hidden=some;b.linha.style.display=b.alvo.style.display=some?'none':'';
    if(some)continue;
    if(prova){
      // na prática só aparecem os pontos; o nome surge quando a resposta está certa
      b.nome=nome;b.linha.style.display=b.alvo.style.display='none';b.label.style.transform='translate('+(x-15).toFixed(1)+'px,'+(y-15).toFixed(1)+'px)';
      b.label.setAttribute('aria-label',prova.feitos.has(nome)?nome:'Ponto '+(i+1));if(prova.feitos.has(nome))b.label.classList.add('certo');continue;
    }
    b.x=x;b.y=y;b.lado=camFixa?lado:(Math.abs(q.x)<.04?b.lado||lado:Math.sign(q.x));
    listas[b.lado>0?1:0].push(b);
  }
  for(const lista of listas){
    lista.sort((a,b)=>a.y-b.y);
    const margem=Math.max(4,Math.min(64,w*.045));
    let piso=5,dist=Math.min(30,Math.max(5,(h-lista.reduce((n,b)=>n+b.alt,0))/Math.max(4,lista.length*2)));
    for(const a of lista){a.cy=Math.max(piso+a.alt/2,a.y);piso=a.cy+a.alt/2+dist}
    let teto=h-4;
    for(const a of [...lista].reverse()){
      a.cy=Math.min(a.cy,teto-a.alt/2);teto=a.cy-a.alt/2-dist;
    }
    for(const a of lista){
      const dir=a.lado>0;
      const perto=Math.min(w*.30,h*.46);
      const edge=dir?Math.min(w-margem-a.larg,Math.max(a.x+30,w/2+perto)):Math.max(margem+a.larg,Math.min(a.x-30,w/2-perto));
      const cx=dir?edge:edge-a.larg;
      let y=a.cy;
      if(Math.abs(edge-a.x)<14&&Math.abs(y-a.y)<14&&lista.length===1)y+=a.y>h*.5?-22:22;
      a.label.style.transform='translate('+cx.toFixed(1)+'px,'+(y-a.alt/2).toFixed(1)+'px)';
      const mx=edge+(a.x-edge)*.42;
      a.linha.setAttribute('points',edge+','+y+' '+mx+','+y+' '+a.x+','+a.y);
      a.alvo.setAttribute('cx',a.x);a.alvo.setAttribute('cy',a.y);
    }
  }
}

// ---- modo cinema ----
const tomadas=[['roupa','Cabeça'],['roupa','Corpo'],['musculos','Corpo'],['musculos','Tronco'],['orgaos','Tronco'],['vasos','Tronco'],['vasos','Cabeça'],['nervos','Cabeça'],['nervos','Costas'],['esqueleto','Costas'],['esqueleto','Corpo']];
const rotuloVista=(k,v)=>camadas.find(c=>c[0]===k)[3].indexOf(v);
// no cinema, cada etapa abre na vista que melhor a mostra
const direcao={respirar:[1,0,2,1,0],movimento:[2,0,2,1,0],digerir:[0,0,0,2,1,1,1],bile:[0,0,1,1,2,2],filtrar:[2,1,0,0,0,0],cilios:[0,0,1,2,2],cardiaco:[2,0,1,0,1,0],circuito:[0,1,1,0,0,2,0],agua:[0,0,0,1,0,0],ureia:[0,0,0,1,2,1],suor:[0,1,1,1,0,0],reflexo:[0,0,1,0,0,1],glicemia:[0,1,0,0,1,0],urina:[0,0,1,1,1,1],evacuar:[0,1,1,0,0,1],menstrual:[0,2,2,1,2,0],ovulacao:[0,0,0,0,1,0],espermatozoides:[2,2,2,0,0,1,1]};
function definirGuiada(v){guiada=v;$('guiada').setAttribute('aria-pressed',v)}
$('guiada').onclick=()=>{definirGuiada(!guiada);if(guiada&&dur){const m=direcao[id]?.[explicacao(id,modo,relogio).i]??modo;if(m!==modo)mudarVista(m)}};
$('sequencia').onclick=()=>{sequencia=!sequencia;$('sequencia').setAttribute('aria-pressed',sequencia);if(!sequencia)cancelarSeguinte()};
const fila=()=>area(id)==='fisio'?sistemas[subsistema][1]:catalogo[sexo].filter(e=>e[4]&&e[0]!=='erecao').map(e=>e[0]);
const proximaAula=()=>{const l=fila();return l[(l.indexOf(id)+1)%l.length]};
const nomeAula=k=>(opcoes(sexo,k).find(e=>e[0]===k)||[])[1];
function cancelarSeguinte(){aSeguir=0;$('seguinte').hidden=true}
function contarSeguinte(t){
  const k=proximaAula();
  if(!k||k===id){cancelarSeguinte();posicao(0);rodando=true;botaoPlay();return}
  if($('seguinte').hidden){$('seguinte').hidden=false;$('nomeSeguinte').textContent=nomeAula(k)}
  $('seguinte').style.setProperty('--p',(100*(1-Math.max(0,aSeguir-t)/2600)).toFixed(1)+'%');
  if(t>=aSeguir){cancelarSeguinte();abrir(sexo,k)}
}
$('seguinte').onclick=()=>{const k=proximaAula();cancelarSeguinte();if(k)abrir(sexo,k)};

// ---- praticar: achar no modelo o ponto que tem o nome pedido ----
const embaralhar=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
function atualizarPraticar(){$('praticar').hidden=!ativo||id==='corpo'||!!filme||new Set(ativo.marcas(relogio).map(p=>p.nome)).size<3}
function comecarProva(){
  if(!ativo||filme)return;
  if(rodando){rodando=false;botaoPlay()}
  cancelarSeguinte();if(!camFixa)enquadrar(true,700);
  const pontos=ativo.marcas(relogio);
  prova={fila:embaralhar([...new Set(pontos.map(p=>p.nome))]),total:0,certas:0,errou:false,feitos:new Set()};prova.total=prova.fila.length;
  $('praticar').setAttribute('aria-pressed',true);corpoPagina.classList.add('praticando');$('dica').hidden=true;$('prova').hidden=false;
  limparTags();perguntar();desenhar();
}
function perguntar(){
  const nome=prova.fila[0];$('provaDeNovo').hidden=!!nome;
  if(nome){$('provaPede').textContent='Qual ponto é';$('provaNome').textContent=nome;$('provaConta').textContent=(prova.total-prova.fila.length+1)+' de '+prova.total}
  else{$('provaPede').textContent=prova.certas===prova.total?'Tudo certo:':'Resultado:';$('provaNome').textContent=prova.certas+' de '+prova.total+' de primeira';$('provaConta').textContent=''}
}
function responder(b,nome){
  if(!prova?.fila.length||prova.feitos.has(nome))return;
  if(nome===prova.fila[0]){
    if(!prova.errou)prova.certas++;
    prova.errou=false;prova.feitos.add(nome);prova.fila.shift();perguntar();
    for(const o of bolhas)if(o.nome===nome)o.label.classList.add('certo');
  }else{prova.errou=true;b.label.classList.remove('errado');void b.label.offsetWidth;b.label.classList.add('errado')}
}
function encerrarProva(){
  if(!prova)return;
  prova=null;$('prova').hidden=true;$('praticar').setAttribute('aria-pressed',false);corpoPagina.classList.remove('praticando');limparTags();desenhar();
}
$('praticar').onclick=()=>prova?encerrarProva():comecarProva();$('provaSair').onclick=encerrarProva;$('provaDeNovo').onclick=()=>{encerrarProva();comecarProva()};
function legendar(v){
  $('legTitulo').textContent=v.titulo;$('legTexto').textContent=v.texto;
  $('legArea').textContent=$('secao').textContent+(dur?' · '+$('titulo').textContent:'');
}
function entrarCinema(){
  if(filme||!ativo||$('cinema').hidden)return;
  encerrarProva();cancelarSeguinte();
  filme={t:0,tomada:0,proxima:7.5};combinando=false;$('combinacao').checked=false;
  corpoPagina.classList.add('cinema');ctl.enabled=false;$('dica').hidden=true;limparTags();
  $('sair').focus({preventScroll:true});tamanho();
  if(area(id)==='camadas'){
    const k=tomadas.findIndex(([c])=>c===id);filme.tomada=k<0?0:k;
    const [c,v]=tomadas[filme.tomada];abrir(sexo,c,null,{vista:rotuloVista(c,v)});
  }else{if(relogio>=1)posicao(0);rodando=true;botaoPlay();mudarVista(direcao[id]?.[0]??0,'corte')}
  voar(1800);legendar(explicacao(id,modo,relogio));
}
function sairCinema(){
  if(!filme)return;
  filme=null;corpoPagina.classList.remove('cinema');ctl.enabled=true;menu(sexo,id);tamanho();enquadrar(true,1100);$('cinema').focus({preventScroll:true});
}
let mudando=false;
async function dirigir(dt){
  filme.t+=dt;
  if(mudando||voo&&area(id)==='camadas')return;
  if(area(id)==='camadas'){
    if(filme.t<filme.proxima)return;
    mudando=true;filme.tomada=(filme.tomada+1)%tomadas.length;
    const [c,v]=tomadas[filme.tomada];
    await abrir(sexo,c,null,{vista:rotuloVista(c,v)});
    if(filme)filme.proxima=filme.t+7.5;
  }else if(relogio>=1){
    mudando=true;
    const proxima=proximaAula()||id;
    if(proxima===id)posicao(0);else await abrir(sexo,proxima);
    rodando=!!filme;
  }else{
    const v=explicacao(id,modo,relogio),m=direcao[id]?.[v.i]??0;
    if(m!==modo)mudarVista(m);
  }
  mudando=false;
}
$('cinema').onclick=entrarCinema;$('sair').onclick=sairCinema;

// ---- controles ----
$('nomes').onclick=()=>{nomes=!nomes;$('nomes').setAttribute('aria-pressed',nomes);limparTags();desenhar()};
$('vivo').onclick=()=>{vivo=!vivo;$('vivo').setAttribute('aria-pressed',vivo);desenhar()};
$('vivo').setAttribute('aria-pressed',vivo);
opcaoMovimento($('movimento'),sim=>{if(vivo!==sim)$('vivo').click()});
$('casa').onclick=()=>{$('dica').hidden=true;enquadrar(true,850)};
$('cheia').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('cheia').hidden=true}
};
if(!document.fullscreenEnabled)$('cheia').hidden=true;
$('fontes').onclick=()=>{$('ref').showModal()};
$('tempo').oninput=e=>posicao(Number(e.target.value)/1000,true);
$('play').onclick=()=>{if(relogio>=1)posicao(0);rodando=!rodando;botaoPlay()};
$('etapaAntes').innerHTML=svg('anterior');$('etapaDepois').innerHTML=svg('seguinte');
$('etapaAntes').onclick=()=>irEtapa(-1);$('etapaDepois').onclick=()=>irEtapa(1);
$('vel').onclick=()=>{vel=vel===1?.5:vel===.5?1.5:vel===1.5?2:1;$('vel').textContent=String(vel).replace('.',',')+'×'};
for(const b of document.querySelectorAll('[data-sex]'))b.onclick=()=>{
  const z=b.dataset.sex;
  if(z===sexo)return;
  ultima.repro=z==='f'?'pelve':'interno';
  if(id==='espermatozoides')ultima.repro='menstrual';
  if(id==='menstrual')ultima.repro='espermatozoides';
  const k=area(id)==='repro'?ultima.repro:id;
  abrir(z,k,ehCamada(k)?selecionadas:null);
};
for(const b of document.querySelectorAll('button[data-area]'))b.onclick=()=>{
  if(b.dataset.area!==area(id))abrir(sexo||'f',ultima[b.dataset.area]||(sexo==='m'?'erecao':'pelve'),b.dataset.area==='camadas'&&combinando?camadasGuardadas:null);
};
$('combinacao').onchange=e=>{
  combinando=e.target.checked;$('isolada').hidden=!combinando;
  if(!combinando&&selecionadas.length>1)abrir(sexo,id,[id]);
};
$('isolada').onclick=()=>{if(selecionadas.length>1)abrir(sexo,id,[id])};
function soltaVista(){if(filme)return;camFixa=false;voo=null;$('dica').hidden=true}
for(const [botao,k] of [['mais',.8],['menos',1.25]])$(botao).onclick=()=>{
  soltaVista();const p=poseAtual();p.dist=Math.max(ctl.minDistance,Math.min(ctl.maxDistance,p.dist*k));
  cam.position.copy(p.alvo).addScaledVector(p.dir,p.dist);desenhar();
};
canvas.addEventListener('wheel',soltaVista,{passive:true});
canvas.addEventListener('pointerdown',e=>{inicio=[e.clientX,e.clientY]});
canvas.addEventListener('pointermove',e=>{if(inicio&&Math.hypot(inicio[0]-e.clientX,inicio[1]-e.clientY)>4){inicio=null;soltaVista()}});
canvas.addEventListener('pointercancel',()=>{inicio=null});
const raio=new T.Raycaster();
canvas.addEventListener('pointerup',e=>{
  if(!inicio||!ativo||filme||prova)return;
  inicio=null;
  const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  cam.updateMatrixWorld(true);raiz.updateMatrixWorld(true);
  raio.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),cam);
  const lista=[];
  raiz.traverseVisible(o=>{if(o.isMesh&&!o.userData.ignorar&&o.name&&o.material.opacity>=.25)lista.push(o)});
  const hit=raio.intersectObjects(lista,false)[0];
  const dica=$('dica');dica.hidden=!hit;
  if(!hit)return;
  if(rodando){rodando=false;botaoPlay()}
  dica.textContent=hit.object.userData.identificar?.(hit.uv)||hit.object.name;
  dica.style.left=Math.max(6,Math.min(w-dica.offsetWidth-6,x+9))+'px';
  dica.style.top=Math.max(5,y-dica.offsetHeight-10)+'px';
});
window.addEventListener('keydown',e=>{
  if($('ref').open||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT'||e.target.closest('#ajustes'))return;
  if(e.code==='Escape'&&prova){encerrarProva();return}
  if(e.code==='Escape'&&filme){sairCinema();return}
  if(e.code==='KeyC'){filme?sairCinema():entrarCinema();return}
  if(filme)return;
  if(!dur&&['ArrowDown','ArrowUp'].includes(e.code)&&ehCamada(id)&&!combinando){
    e.preventDefault();
    const i=camadas.findIndex(c=>c[0]===id)+(e.code==='ArrowDown'?1:-1);
    if(camadas[i]&&$('load').hidden&&!transicao.ativa)abrir(sexo,camadas[i][0]);
    return;
  }
  if(!dur)return;
  if(['PageUp','PageDown'].includes(e.code)){e.preventDefault();irEtapa(e.code==='PageDown'?1:-1);return}
  if(['BUTTON','INPUT','A'].includes(e.target.tagName))return;
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();posicao(relogio+(e.code==='ArrowRight'?1:-1)/dur,true)}
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();rodando=false;botaoPlay();$('load').textContent='Recuperando a visualização…';$('load').hidden=false});
canvas.addEventListener('webglcontextrestored',()=>{$('load').hidden=true;desenhar()});

// ---- laço de desenho ----
// se a placa de vídeo não acompanhar, a nitidez cai antes da fluidez
let ritmo=0,quadros=0;
function medir(dt){
  if(dt>.4)return;
  ritmo=ritmo?ritmo*.92+dt*.08:dt;
  if(++quadros>40&&ritmo>.046&&nitidez>.75){nitidez=Math.max(.75,nitidez*.8);renderer.setPixelRatio(nitidez);quadros=0;ritmo=0;tamanho()}
}
let ultimoQuadro=0;
function quadro(t){
  requestAnimationFrame(quadro);
  const dt=Math.min(.15,(t-ultimoQuadro)/1000);
  if(document.hidden||!ativo||$('ref').open){antes=ultimoQuadro=t;return}
  const continuo=rodando||voo||filme||transicao.ativa;
  if(continuo)medir((t-ultimoQuadro)/1000);
  ultimoQuadro=t;
  if(transicao.ativa)transicao.passo(t);
  if(filme){dirigir(dt);desenhar()}
  if(rodando&&dur&&t-antes>custoPasso){
    const alvo=relogio+Math.min(.15,(t-antes)/1000)*vel/dur;
    const proximo=pausarPorEtapa&&!filme?explicacao(id,modo,relogio).lista.find(([p])=>p>relogio&&p<=alvo):null;
    const a=performance.now();
    if(proximo)posicao(proximo[0],true);else posicao(alvo);
    custoPasso=performance.now()-a>13?30:14;
    antes=t;
  }else if(!rodando)antes=t;
  if(aSeguir)contarSeguinte(t);
  if(fundoMicro.objeto.visible&&(rodando||voo||filme)){fundoMicro.uniformes.tempo.value+=dt;fundoMicro.uniformes.pixels.value=canvas.height;precisa=true}
  if(ativo.viver&&(vivo||filme)&&t-ultimoVivo>30){
    tempoVivo+=Math.min(.1,(t-ultimoVivo)/1000);ultimoVivo=t;ativo.viver(tempoVivo);po.mover(tempoVivo,canvas.height);precisa=true;
  }
  if(voo){
    voo.inicio||=t;
    const x=Math.min(1,(t-voo.inicio)/voo.ms),de=voo.de;
    if(x>=1)voo=null;
    aplicar(entrePoses(de,poseAlvo(),suave(x)));
  }else if(filme)aplicar(poseAlvo());
  else{ctl.update();profundidade()}
  if(precisa){luzes.seguir(cam);renderizar(renderer,cena,cam);precisa=false}
  if(guia){mostrarTags();guia=false}
}
iniciarVisual(()=>posicao(relogio));
const [sx,top]=location.hash.slice(1).split('/');
$('voltar').hidden=!location.protocol.startsWith('http');
tamanho();
abrir(sx==='m'?'m':'f',top||'roupa');
requestAnimationFrame(quadro);
window.addEventListener('hashchange',()=>{const [a,b]=location.hash.slice(1).split('/');if(b&&(a!==sexo||b!==id))abrir(a==='m'?'m':'f',b)});
export const atlas={abrir,posicao,mudarVista,enquadrar,catalogo,camadas,fisiologia,cena,cam,ctl,renderer,mostrarTags,entrarCinema,sairCinema,get id(){return id},get modo(){return modo},get dur(){return dur},get ativo(){return ativo},get raiz(){return raiz},get ritmo(){return [ritmo,nitidez]},
  pular(){voo=null;transicao.descartar();rodando=false;aplicar(poseAlvo())},viver(t){tempoVivo=t;ativo.viver?.(t);po.mover(t,canvas.height)},foto(){luzes.seguir(cam);renderizar(renderer,cena,cam);return canvas}};