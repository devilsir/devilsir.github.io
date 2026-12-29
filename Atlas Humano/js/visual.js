import {curvas,companheiras,visual} from './fluidos.js';

const $=id=>document.getElementById(id);
const cores={c:'#59e7f1',v:'#ff6868',a:'#ffbb54',m:'#ce8e5d',g:'#b2e95e',b:'#72a8ff',r:'#ff955d',l:'#d496ff',p:'#ff92c4',f:'#ffdf91',t:'#68dfc3',n:'#e6ffcc'};
const chaves={
  beber:'cÁgua|tVia aérea|rContração',
  deglutir:'aBolo alimentar|tVia aérea|rContração',
  comer:'aAlimento|cSaliva|rContração',
  digerir:'aQuimo|gBile|mResíduos|cÁgua',
  digerir2:'aAçúcares e aminoácidos|gLipídios',
  bile:'gBile|fSuco pancreático|aQuimo',
  bile2:'aGordura|gSais biliares|cLipase',
  evacuar:'mFezes|rContração',
  respirar:'cAr|fDiafragma|rContração',
  respirar2:'cO₂ para o sangue|aCO₂ para o alvéolo',
  movimento:'fAtivação nervosa|rContração',
  movimento1:'fAtivação nervosa',
  movimento2:'tActina|rMiosina|fDisco Z',
  cardiaco:'bMenos O₂|vMais O₂|fValvas',
  cardiaco2:'rMúsculo cardíaco',
  circuito:'bMenos O₂|vMais O₂|cO₂|aCO₂',
  cilios:'tMuco|fCílios|aPartículas',
  cilios1:'tMuco|fCílios|aPartículas',
  cilios2:'aMuco rumo à faringe',
  reflexo:'tSensitivo|rMotor|lInibição',
  filtrar:'aFiltrado|cÁgua e solutos|gSais|lSecreção',
  filtrar1:'vHemácias|cÁgua e solutos|aFiltrado',
  filtrar2:'vArtéria|bVeia|aUrina',
  agua:'lADH|cÁgua|aLíquido tubular',
  urina:'aUrina|rContração',
  ureia:'aUreia|vArtéria|bVeia',
  ureia2:'aUreia no filtrado|vHemácias',
  suor:'cSuor|aSinal e sais|vSangue',
  glicemia:'cInsulina|pGlucagon|aGlicose e glicogênio',
  espermatozoides:'aGametas|cSecreções|fSêmen',
  espermatozoides2:'aCélulas germinativas|tSertoli',
  ovulacao:'aOvócito ampliado|cLíquido folicular',
  menstrual:'vFluxo menstrual|aCorpo lúteo',
  menstrual2:'vArtérias espiraladas|fGlândulas',
  gestacao:'cLíquido amniótico|vVeia|bArtérias umbilicais',
  gestacao2:'',
  erecao:'vEntrada arterial|bRetorno venoso',
  erecao2:''
};
let dados=null,outras=[],vaos=[],atualizar=null;
const atividades=new Set(['respirar','movimento','reflexo','urina','evacuar','beber','deglutir','comer','digerir','bile','cardiaco','circuito']);
const comSeta={beber:[],comer:[],deglutir:[],urina:[],evacuar:[0,2],digerir:[0,1],bile:[0,1],ureia:[0,1,2],glicemia:[0,1],filtrar:[0,2],movimento:[0,1],cardiaco:[0,1],menstrual:[],ovulacao:[],erecao:[0],gestacao:[0,1],espermatozoides:[]};
function configurar(id,modo,raiz){
  const tecidos=new Set();
  let fluido=false;
  raiz.traverseVisible(o=>{
    if(!o.isMesh||!o.material)return;
    const m=o.material;
    if(m.userData.fluido){fluido=true;return}
    if(o.isInstancedMesh||o.userData.ignorar&&!m.transparent||!m.isMeshStandardMaterial)return;
    if(o.userData.parede||/^(Músculo detrusor|Ur[eé]ter|Ducto|Parede|Cápsula|Capilar|Estômago|Miométrio|Corpo cavernoso|Tecido|Célula|Pâncreas|Lipí|Fígado|Pulmão|Bexiga|Epiderme|Derme|Língua|Alvéolo|Ventrículo|Átrio|Camada funcional|Cordão umbilical|Músculo |Substância |Luz do duodeno|Vasos |Vilosidade|Faringe|Glândula sudor|Bronquíolo|Traqueia|Tuba uterina)/i.test(o.name)||m.transparent&&m.opacity<1&&!/sinus|água|líquido|sangue|vapor|transferência/i.test(o.name)){
      tecidos.add(m);
    }
  });
  vaos=Array.from(tecidos,m=>({m,op:1,trans:m.transparent,depth:m.depthWrite}));
  $('alfaFluidos').parentElement.hidden=!fluido&&!(id==='erecao'&&modo!==2);
  $('alfaTecidos').parentElement.hidden=vaos.length===0;
  $('vetores').parentElement.hidden=comSeta[id]?!comSeta[id].includes(modo):false;
  $('destaque').parentElement.hidden=!atividades.has(id)||(modo===1&&id==='reflexo')||(modo===2&&['bile','digerir','respirar'].includes(id));
  $('visual').hidden=![...$('ajustes').querySelectorAll('label')].some(o=>!o.hidden);
}

export function preparar(id,modo,raiz,dur,nota){
  fechar();
  vaos=[];dados=dur?curvas[id]:null;
  $('grafico').hidden=!dados;
  if(dados){
    outras=companheiras[id]||[];$('grafico').classList.toggle('largo',outras.length>1);
    const nomes=[[dados[0],'#e4604f'],...outras].map(([n,c])=>{const o=document.createElement('span');o.textContent=n;o.style.setProperty('--tom',c);return o});
    $('variavel').replaceChildren(...nomes);
    $('outrasCurvas').replaceChildren(...outras.map(([n,c,f])=>{
      const o=document.createElementNS('http://www.w3.org/2000/svg','path');
      o.setAttribute('d','M'+Array.from({length:241},(_,i)=>(4+118*i/240).toFixed(2)+' '+(27-22*f(i/240)).toFixed(2)).join(' L'));
      o.setAttribute('stroke',c);o.setAttribute('fill','none');o.setAttribute('stroke-width','1.1');return o;
    }));
    const pt=t=>[4+118*t,27-22*dados[1](t)];
    const linha='M'+Array.from({length:121},(_,i)=>pt(i/120).map(x=>x.toFixed(2)).join(' ')).join(' L');
    $('baseCurva').setAttribute('d',linha);
    $('feitoCurva').setAttribute('d',linha);
  }
  const el=$('nota'),itens=dur?(chaves[id+modo]??chaves[id]):null;
  el.classList.toggle('chaves',!!itens);
  el.replaceChildren();
  el.title=nota;
  if(itens){
    for(const par of itens.split('|')){
      const p=document.createElement('span'),cor=document.createElement('b');
      cor.style.setProperty('--tom',cores[par[0]]);
      p.append(cor,par.slice(1));el.append(p);
    }
  }else el.textContent=nota;
  if(dur)configurar(id,modo,raiz);
  else $('visual').hidden=true;
}

export function grafico(t){
  if(!dados)return;
  const x=4+118*t,y=27-22*dados[1](t);
  $('cursorCurva').setAttribute('d','M'+x+' 2V29');
  $('pontoCurva').setAttribute('cx',x);$('pontoCurva').setAttribute('cy',y);
  $('trechoCurva').setAttribute('width',x);
}
export function renderizar(renderer,cena,cam){
  const alfa=Number($('alfaTecidos').value)/100;
  if(alfa===1||vaos.length===0){renderer.render(cena,cam);return}
  for(const v of vaos){
    const m=v.m;v.op=m.opacity;v.trans=m.transparent;v.depth=m.depthWrite;
    m.opacity*=alfa;m.transparent=true;m.depthWrite=false;
  }
  try{renderer.render(cena,cam)}
  finally{
    for(const v of vaos){
      v.m.opacity=v.op;v.m.transparent=v.trans;v.m.depthWrite=v.depth;
    }
  }
}
function fechar(){
  $('ajustes').hidden=true;
  $('visual').setAttribute('aria-expanded','false');
}
export function iniciarVisual(fn){
  atualizar=()=>{
    const op=Number($('alfaFluidos').value);
    $('valFluidos').textContent=op+'%';$('valTecidos').textContent=$('alfaTecidos').value+'%';
    visual.opacidade.value=op/80;visual.setas=$('vetores').checked;visual.realce=$('destaque').checked;
    fn();
  };
  $('visual').onclick=()=>{
    if(!$('ajustes').hidden){fechar();return}
    $('ajustes').hidden=false;$('visual').setAttribute('aria-expanded','true');
    const y=$('visual').getBoundingClientRect().bottom-$('ajustes').parentElement.getBoundingClientRect().top+7;
    $('ajustes').style.top=y+'px';$('ajustes').style.maxHeight='calc(100% - '+(y+10)+'px)';
  };
  $('fecharVisual').onclick=()=>{fechar();$('visual').focus()};
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#ajustes,#visual'))fechar();
  });
  window.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!$('ajustes').hidden){fechar();$('visual').focus()}
  });
  $('ajustes').addEventListener('input',e=>{if(e.target.tagName==='INPUT')atualizar()});
  $('padrao').onclick=()=>{
    $('alfaFluidos').value=80;$('alfaTecidos').value=100;
    $('vetores').checked=$('destaque').checked=true;atualizar();
  };
}
