import {contextArt} from './tv-context-art.js';
import {effectGroups,shotAt,effectScale,topicMotion,smooth} from './tv-graphics.js';
import {sceneFor,E as svg} from './tv-scenes.js';
import {makeAnchor,mouthShapes} from './tv-anchor.js';
export {mouthShapes};
const path=(d,fill,attrs={})=>svg('path',{d,fill,...attrs});
const rect=(x,y,width,height,fill,rx=0,attrs={})=>svg('rect',{x,y,width,height,fill,rx,...attrs});
const ellipse=(cx,cy,rx,ry,fill,attrs={})=>svg('ellipse',{cx,cy,rx,ry,fill,...attrs});
const line=(d,stroke,width=1,attrs={})=>path(d,'none',{stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...attrs});
const group=(cls,...children)=>svg('g',{class:cls},...children);
const txt=(x,y,s,size,fill='#dcecf8',attrs={})=>svg('text',{x,y,fill,'font-size':size,'font-family':'system-ui, sans-serif',...attrs},s);
const gradient=(id,stops,attrs={})=>svg('linearGradient',{id,x1:'0%',y1:'0%',x2:'100%',y2:'100%',...attrs},...stops.map(([offset,color])=>svg('stop',{offset,'stop-color':color})));
const radial=(id,stops)=>svg('radialGradient',{id},...stops.map(([offset,color,opacity=1])=>svg('stop',{offset,'stop-color':color,'stop-opacity':opacity})));
const topics={trade:'COMÉRCIO E LOGÍSTICA',water:'ENERGIA E ÁGUA',chip:'TECNOLOGIA',civil:'SERVIÇOS CIVIS',science:'CIÊNCIA',medicine:'SAÚDE',math:'MATEMÁTICA',privacy:'PRIVACIDADE',law:'REGULAÇÃO',media:'MÍDIA E AUTORIA',people:'TRABALHO E SOCIEDADE',education:'EDUCAÇÃO',summit:'COOPERAÇÃO',weather:'CLIMA',clinic:'SAÚDE',factory:'INFRAESTRUTURA',connect:'CONECTIVIDADE',audit:'GOVERNANÇA',document:'DOCUMENTOS',algorithm:'PESQUISA',minerals:'MINERAIS E INDÚSTRIA',world:'MUNDOS INTERATIVOS',chart:'ECONOMIA',energy:'ENERGIA'};
export function visualTopic(n){
 if(n.kind==='clima')return 'weather';
 if(n.ethics||n.kind==='sociedade'||n.human)return n.human?'civil':'people';
 const k=Object.keys(n.fx||{});
 if(k.some(x=>['chips','memoria','rede'].includes(x)))return 'chip';
 if(k.some(x=>['energia','trafo','sol','risco','agua'].includes(x)))return 'energy';
 if(k.some(x=>['frete','obra'].includes(x)))return 'trade';
 if(k.some(x=>['demanda','juros','apiPrice','talento'].includes(x)))return 'chart';
 if(k.includes('regul'))return 'law';
 return 'chip';
}
export function presenter(){
 const broll=contextArt(),reporter=makeAnchor(),anchor=reporter.node;
 const node=document.createElement('div');node.className='tv-screen';node.setAttribute('aria-hidden','true');
 const sideWall=group('tv-side-wall',path('M5 39L19 34V151L5 160Z','#193b52'),line('M19 34v117','#406e84',1),...Array.from({length:5},(_,i)=>line(`M${25+i*7} 35v117`,'#315973',.6,{opacity:.45})));
 const grid=group('tv-studio-grid',...Array.from({length:7},(_,i)=>line('M'+(i*64)+' 32V145','#517b96',.5,{opacity:'.18'})),...Array.from({length:4},(_,i)=>line('M0 '+(46+i*30)+'H384','#477080',.45,{opacity:'.20'})));
 const lightSweep=group('tv-studio-lights',ellipse(114,43,104,70,'url(#tv-spot)'),ellipse(267,52,111,76,'url(#tv-spot2)'),line('M18 29Q193 32 366 27','#728ba3',.7,{opacity:.45}));
 const monitorArt=group('tv-graphic-scene'),topicArt=group('tv-topic-art',monitorArt);
 const marker=ellipse(0,0,2.3,2.3,'#f3ce8b',{class:'tv-graphic-marker'});
 const screenTitle=txt(224,51,'',8.1,'#c4e7ee',{'font-weight':'800','letter-spacing':'.45'}),screenPhase=txt(224,130,'',7.2,'#e6d19e',{'font-weight':'700'}),screenRail=rect(224,136,132,2,'#43657d',1),screenFill=rect(224,136,0,2,'#e2c18a',1);
 const screen=group('tv-wall-monitor',rect(212,37,158,110,'#101d33',6,{stroke:'#7ca9ba','stroke-width':.9}),rect(215,40,152,104,'#173a54',4),rect(221,54,140,66,'#102b44',3),topicArt,screenTitle,screenPhase,screenRail,screenFill,marker,rect(214,147,154,3,'#0c2038',2));
 const board=group('tv-impact-board',rect(145,32,229,147,'#11283f',5,{stroke:'#7ac7d0','stroke-width':.9}),rect(146,33,227,22,'#26526a',4),txt(155,48,'IMPACTO NO JOGO',9.4,'#eef6f7',{'font-weight':'800','letter-spacing':'.5'}));
 const boardPage=txt(365,48,'1/1',8,'#b5d7e8',{'text-anchor':'end'});board.appendChild(boardPage);
 board.appendChild(txt(155,65,'VARIAÇÃO NO AUGE • UNIDADE INDICADA',7.1,'#97c6d7',{'letter-spacing':'.35','font-weight':'700'}));
 const bars=[];
 for(let i=0;i<3;i++){const y=79+i*29,label=txt(155,y,'',8.7,'#e5eff4',{'font-weight':'650'}),val=txt(365,y,'',10,'#f7dfaa',{'text-anchor':'end','font-weight':'850'}),base=rect(155,y+5,210,8,'#284a63',2),bar=rect(260,y+5,0,8,'#80ded9',2),center=line('M260 '+(y+4)+'v10','#d3e8eb',.65),row=group('tv-impact-row',label,val,base,bar,center);board.appendChild(row);bars.push({row,label,val,bar});}
 board.appendChild(txt(155,174,'−  REDUÇÃO',7,'#9ab8dc'));board.appendChild(txt(365,174,'AUMENTO  +',7,'#a4dfd4',{'text-anchor':'end'}));
 const empty=txt(155,103,'Sem variação direta de índices.',9.5,'#c5e5ec');board.appendChild(empty);
 const lower=txt(15,191,'BOLETIM',7.2,'#87d9df',{'font-weight':'800','letter-spacing':'1.1'}),effect=txt(15,202,'',9.8,'#e9f6f7',{'font-weight':'800'}),lowerRight=txt(367,201,'AI NEWS',8.1,'#a5c9d9',{'font-weight':'750','text-anchor':'end'});
 const bumperLogo=group('tv-bumper-logo',rect(24,62,3,61,'#82e3de',1),txt(35,86,'AI NEWS',28,'#edfafe',{'font-weight':'900','letter-spacing':'2.4'}),txt(37,107,'ACONTECIMENTOS EM FOCO',9.2,'#b9dce5',{'font-weight':'700','letter-spacing':'1.9'}),line('M37 119h147','#97e3df',1.5));
 const orbit=group('tv-opening-orbit',ellipse(291,104,64,61,'none',{stroke:'#69c7cf','stroke-width':1.2}),ellipse(291,104,34,61,'none',{stroke:'#81c8d5','stroke-width':.9}),ellipse(291,104,64,24,'none',{stroke:'#81c8d5','stroke-width':.9}),line('M230 104h121M291 44v121','#81c8d5',.8),ellipse(337,66,4,4,'#f0cd8b'));
 const bumper=group('tv-bumper',rect(0,0,384,208,'url(#tv-intro)'),path('M0 151L384 26V84L0 208Z','#265e79',{opacity:.8}),path('M0 141L384 16V22L0 147Z','#83dcd8'),orbit,bumperLogo);
 const sweep=rect(0,0,384,1.5,'#a2e7df',0,{class:'tv-opening-sweep',opacity:.6});
 const header=group('tv-channel-header',rect(0,0,384,28,'#0b223c'),rect(0,26,384,2,'#396c85'),rect(11,7,64,14,'#b34e61',2),ellipse(18,14,2.5,2.5,'#fff0e7'),txt(25,17,'BOLETIM',7.6,'#fff',{'font-weight':'850','letter-spacing':'.7'}),txt(372,18,'AI / NEWS',11.2,'#d8f1f4',{'text-anchor':'end','font-weight':'850','letter-spacing':'1.3'}));
 const studio=svg('svg',{viewBox:'0 0 384 208',class:'tv-studio-svg',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'},
  svg('defs',{},
   gradient('tv-bg',[[0,'#122d45'],[.45,'#284f69'],[1,'#122d47']]),gradient('tv-intro',[[0,'#132f4d'],[.7,'#1b5a76'],[1,'#0e263d']]),gradient('tv-skin',[[0,'#e8ba94'],[.58,'#d09a7c'],[1,'#aa6e5b']]),gradient('tv-shadowSkin',[[0,'#d9a181'],[1,'#a66d5c']]),gradient('tv-hair',[[0,'#48404b'],[.55,'#302d39'],[1,'#1d2533']]),gradient('tv-jacket',[[0,'#537288'],[.5,'#284962'],[1,'#16354f']]),gradient('tv-sleeve',[[0,'#4a6b83'],[1,'#234259']]),gradient('tv-shirt',[[0,'#f3ede3'],[1,'#bdcfd6']]),gradient('tv-tie',[[0,'#c87e7e'],[1,'#89505f']]),gradient('tv-desk',[[0,'#507d95'],[.6,'#24445e'],[1,'#16314b']]),radial('tv-spot',[[0,'#8bb5c9',.27],[1,'#8bb5c9',0]]),radial('tv-spot2',[[0,'#68c9d1',.15],[1,'#68c9d1',0]])),
  rect(0,0,384,208,'url(#tv-bg)'),grid,lightSweep,path('M0 152Q192 132 384 151V180H0Z','#143249'),path('M0 163Q192 138 384 163V181H0Z','#234963'),line('M0 163Q192 138 384 163','#618da4',1),sideWall,screen,anchor,board,broll.node,
  rect(0,181,384,27,'#0c243c'),rect(0,181,384,2,'#7cd8d9'),rect(311,184,73,24,'#1b405a'),lower,effect,lowerRight,header,sweep,bumper);
 node.appendChild(studio);
 let elapsed=0,duration=1,page=0,pageKind='headline',wasReduced=false,topic='chip',scene=sceneFor('chip'),groups=[[]],effectList=[],currentGroup=-1;
 function pose(t,reduced=false){
  const shot=shotAt(t,duration,groups.length,reduced),intro=shot.intro;
  const side=pageKind==='headline'?0:intro;
  anchor.setAttribute('transform','translate('+(-10*side).toFixed(2)+' '+(41*side).toFixed(2)+') scale('+(1-.27*side).toFixed(3)+')');
  screen.setAttribute('opacity',String(pageKind==='headline'?1:1-intro));sideWall.setAttribute('opacity',String(1-.55*side));
  board.setAttribute('opacity',String(pageKind==='impact'?intro:0));board.setAttribute('transform','translate('+((1-intro)*16).toFixed(2)+' 0)');
  broll.pose(t,reduced,pageKind==='context');
  if(shot.index!==currentGroup){currentGroup=shot.index;const list=groups[shot.index];boardPage.textContent=(shot.index+1)+'/'+groups.length;empty.setAttribute('opacity',list.length?'0':'1');bars.forEach(({row,label,val},i)=>{const e=list[i];row.setAttribute('opacity',e?'1':'0');label.textContent=e?.label||'';val.textContent=e?.rendered||'';});}
  bars.forEach(({bar},i)=>{const e=groups[shot.index]?.[i],width=e?Math.abs(e.delta)/effectScale(effectList,e.unit)*103*shot.reveal:0;bar.setAttribute('width',width.toFixed(2));bar.setAttribute('x',String(e?.delta<0?260-width:260));bar.setAttribute('fill',e?.delta<0?'#93b8e5':'#80ded9');});
  const clock=reduced?2:t,phase=scene.animate(clock);screenPhase.textContent=phase;
  const f=reduced?.5:(clock%5)/5;screenFill.setAttribute('width',(132*f).toFixed(1));marker.setAttribute('cx',(224+132*f).toFixed(2));marker.setAttribute('cy','136.9');marker.setAttribute('opacity',pageKind==='headline'?'1':'0');
  const sig=topicMotion(topic,clock,reduced);lightSweep.setAttribute('opacity',String(.84+.16*sig.pulse));
  reporter.pose(t,reduced);
  bumper.setAttribute('opacity',String(reduced||page?0:1-smooth((t-.18)/.73)));bumper.setAttribute('transform','translate('+(-384*smooth((t-.48)/.58)).toFixed(2)+' 0)');
  orbit.setAttribute('transform','rotate('+(reduced?0:Math.sin(t*2)*12).toFixed(2)+' 291 104)');
  bumperLogo.setAttribute('transform','translate('+((1-smooth(t/.6))*12).toFixed(2)+' 0)');
  sweep.setAttribute('opacity',String(reduced||t>=.8?0:.55*(1-t/.8)));sweep.setAttribute('transform','translate(0 '+Math.min(208,t/.8*208).toFixed(1)+')');
  lower.setAttribute('opacity',String(.7+.3*intro));effect.setAttribute('opacity',String(.55+.45*intro));
 }
 return {node,story(n,s,p,text,total,kind){page=p;pageKind=kind||(p?'impact':'headline');topic=s.visual||s.topic||visualTopic(n);scene=sceneFor(topic);topic=scene.name;elapsed=0;duration=total;wasReduced=false;effectList=s.effects;groups=effectGroups(effectList);currentGroup=-1;
  monitorArt.replaceChildren(svg('defs',{},svg('clipPath',{id:'tv-headline-viewport'},rect(0,0,210,90,'#fff',3))),svg('g',{'clip-path':'url(#tv-headline-viewport)'},...scene.nodes),rect(0,0,210,90,'none',3,{stroke:'#6a9db1','stroke-width':'.4'}));monitorArt.setAttribute('transform','translate(221 55) scale(.6667 .7222)');screenTitle.textContent=topics[topic]||topics.chip;
  broll.set(s.topic||visualTopic(n),s.visual);
  const label=topics[topic]||topics.chip;lower.textContent=pageKind==='context'?'ENTENDA O CONTEXTO':pageKind==='impact'?'EFEITOS NO JOGO':'MANCHETE';effect.textContent=pageKind==='impact'?'DADOS DO BOLETIM':label;lowerRight.textContent=pageKind==='impact'?'ANÁLISE':s.source?'FONTE NO PAINEL':'AI NEWS';
  reporter.speak(text,duration,pageKind,topic);pose(0);
 },update(dt,paused,reduced){if(reduced){if(!wasReduced)pose(0,true);wasReduced=true;return;}if(wasReduced){wasReduced=false;if(paused)return;pose(elapsed);}if(!paused){elapsed=Math.min(duration,elapsed+Math.max(0,dt));pose(elapsed);}},get elapsed(){return elapsed;}};
}
