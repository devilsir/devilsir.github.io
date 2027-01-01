const NS='http://www.w3.org/2000/svg';
const svg=(tag,attrs={},...children)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));for(const c of children)e.appendChild(typeof c==='string'?document.createTextNode(c):c);return e;};
const path=(d,fill,attrs={})=>svg('path',{d,fill,...attrs});
const rect=(x,y,width,height,fill,rx=0,attrs={})=>svg('rect',{x,y,width,height,fill,rx,...attrs});
const ellipse=(cx,cy,rx,ry,fill,attrs={})=>svg('ellipse',{cx,cy,rx,ry,fill,...attrs});
const line=(d,stroke,width=1,attrs={})=>path(d,'none',{stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...attrs});
const group=(cls,...children)=>svg('g',{class:cls},...children);
const txt=(x,y,s,size,fill='#dcecf8',attrs={})=>svg('text',{x,y,fill,'font-size':size,'font-family':'system-ui, sans-serif',...attrs},s);
const gradient=(id,stops,attrs={})=>svg('linearGradient',{id,x1:'0%',y1:'0%',x2:'100%',y2:'100%',...attrs},...stops.map(([offset,color])=>svg('stop',{offset,'stop-color':color})));
const skin='#cf987b',shade='#ac725d',hair='#2f252d',ink='#332634',suit='#234155';
const ease=(x)=>Math.sin(Math.PI*Math.max(0,Math.min(1,x)))**2;
const topicFor=n=>{
 const keys=Object.keys(n.fx||{});
 if(n.ethics||n.kind==='sociedade'||n.human)return ['SOCIEDADE','people'];
 if(keys.some(k=>['energia','trafo','sol','risco'].includes(k)))return ['ENERGIA','energy'];
 if(keys.some(k=>['chips','memoria','rede'].includes(k)))return ['TECNOLOGIA','chip'];
 if(keys.some(k=>['frete','obra'].includes(k)))return ['LOGÍSTICA','cargo'];
 if(n.kind==='clima')return ['CLIMA','weather'];
 if(keys.includes('demanda')||keys.includes('juros'))return ['ECONOMIA','chart'];
 return ['INTELIGÊNCIA ARTIFICIAL','chip'];
};
const makeIcons=()=>({
 chip:[rect(283,55,46,38,'#17485e',5,{stroke:'#8ee8e2','stroke-width':2}),rect(296,65,20,18,'#60c5cb',2),line('M288 48v7m10-7v7m12-7v7m10-7v7M288 93v7m10-7v7m12-7v7m10-7v7M276 60h7m-7 12h7m-7 12h7m46-24h7m-7 12h7m-7 12h7','#8ee8e2',2)],
 energy:[path('M309 48L287 78h16l-6 23 27-33h-17z','#ffe28d'),line('M273 76h8m50 0h8M306 42v5','#90c9d7',2)],
 cargo:[rect(274,61,41,27,'#70c9d4',2),path('M315 68h12l9 11v9h-21z','#d7e5f1'),ellipse(286,90,6,6,'#103447',{stroke:'#bddce8'}),ellipse(325,90,6,6,'#103447',{stroke:'#bddce8'}),line('M279 67h30m-30 6h30','#184554')],
 weather:[ellipse(298,66,15,15,'#efd480'),path('M276 81q1-10 11-10q3-14 15-11q11 0 13 10q17-1 17 11q0 10-11 10h-36q-9 0-9-10','#a9d4e8'),line('M290 96l-4 8m18-8-4 8m18-8-4 8','#5cc6e1',3)],
 people:[ellipse(306,60,10,11,'#a4dedf'),ellipse(284,70,7,8,'#79aebf'),ellipse(328,70,7,8,'#79aebf'),path('M289 94v-9q0-15 17-15t17 15v9z','#a4dedf'),path('M272 94V84q0-12 12-12l6 2q-7 5-7 17v3zM340 94V84q0-12-12-12l-6 2q7 5 7 17v3z','#79aebf')],
 chart:[line('M275 55v39h64','#b8d7e6',2),rect(284,79,10,15,'#62c4c5'),rect(301,69,10,25,'#76d8d9'),rect(318,57,10,37,'#d3c17e'),line('M283 72l20-12 11 2 19-17','#e5dbab',2)]
});
export function mouthShapes(text){
 const s=String(text||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const frames=[];for(const c of s){const m=/[.,;:!?]/.test(c)?['closed','closed','closed']:/\s/.test(c)?['closed']: /[ao]/.test(c)?[c==='o'?'round':'wide']: /[ue]/.test(c)?[c==='u'?'round':'smile']: /[i]/.test(c)?['smile']: /[bmp]/.test(c)?['closed']:['small'];frames.push(...m);}
 return frames.length?frames:['closed'];
}
const mouths={closed:'M169 96Q178 98 187 96Q178 100 169 96Z',small:'M171 96Q178 93 185 96Q178 101 171 96Z',wide:'M169 95Q178 91 187 95Q184 107 178 107Q172 107 169 95Z',round:'M173 95Q178 91 183 95Q185 104 178 105Q171 104 173 95Z',smile:'M167 95Q178 92 189 95Q181 103 167 95Z'};
export function presenter(){
 const icons=makeIcons();
 const node=document.createElement('div');node.className='tv-screen';node.setAttribute('aria-hidden','true');
 const mouth=path(mouths.closed,'#753f44',{class:'tv-mouth',stroke:'#874d4d','stroke-width':'.6'});
 const eyes=group('tv-eyes',ellipse(165,77,5.3,3.5,'#f5ded0'),ellipse(191,77,5.3,3.5,'#f5ded0'),ellipse(165,77,2.5,3,ink),ellipse(191,77,2.5,3,ink),ellipse(164.2,76.1,.8,.8,'white'),ellipse(190.2,76.1,.8,.8,'white'));
 const head=group('tv-head-art',
   ellipse(152,79,5,9,shade),ellipse(203,79,5,9,shade),
   path('M152 66Q149 45 163 39Q181 30 198 45Q208 54 203 78L201 96Q194 113 178 116Q161 112 154 96Z','url(#tv-skin)'),
   path('M152 71L150 55Q150 37 171 34Q194 24 204 44Q211 55 203 72L199 59Q195 47 188 46Q170 56 159 51L155 69Z',hair),
   line('M158 45Q177 30 195 42','#56434b',2),line('M160 70q6-4 12 0M185 70q6-4 12 0','#5b4040',2),eyes,
   path('M178 78l-4 12q4 3 9 0l-3-12','url(#tv-shade)'),line('M174 89q4 3 8 0',shade,.9),mouth,
   line('M171 108q7 2 14 0','#ba7b66',1),line('M155 84q1-4-2-5M201 84q-1-4 2-5',shade,1));
 const torso=group('tv-torso',
   path('M162 110L161 121L145 127L178 152L212 127L195 121L194 110Z',shade),
   path('M143 125L161 118L178 139L195 118L213 125L229 158L124 158Z','#f1e9e3'),
   path('M174 136l4-4 5 4-3 7 5 23h-14l5-23z','#b26465'),
   path('M160 118L138 124Q120 129 113 152L111 165H175L153 140L160 136L149 129Z','url(#tv-suit)'),
   path('M196 118L218 124Q236 129 243 155L245 165H181L203 140L196 136L207 129Z','url(#tv-suit)'),
   line('M140 129l17 11-5 3 23 19M216 129l-17 11 5 3-23 19','#688399',1.4),
   path('M212 146h16v5h-16z','#203a50'),path('M215 146l5-5 5 5','#bbcdd6'),ellipse(179,157,1.8,1.8,'#c2a484'));
 const arm=group('tv-arm',path('M132 134Q112 134 109 148L101 162L114 174L137 152Z','url(#tv-suit)'),group('tv-forearm',path('M102 159Q113 154 124 159L148 154L150 166L120 175Q106 177 101 169Z',suit),rect(143,155,8,13,'#e6dfd8',2),path('M149 155q10-7 17-3l8 3q2 3-2 4l-7-1 7 5q2 4-3 4l-12-4-8 2Z',skin),line('M159 159l8 4M157 161l8 4',shade,.7)));
 const rightArm=group('tv-right-arm',path('M219 134Q243 134 245 157L237 173L218 157Z','url(#tv-suit)'),path('M237 157Q224 154 213 162L198 162V173l29 1Q240 172 240 164Z',suit),rect(196,161,8,12,'#ede4dc',2),path('M199 162q-7-4-14-2l-8 3q-2 3 2 4l8-1-5 3q-2 3 2 4l15-2Z',skin));
 const topic=svg('g',{class:'tv-topic-art'});
 const topicText=txt(306,116,'',8.3,'#8de4de',{'text-anchor':'middle','font-weight':'700','letter-spacing':'.8'});
 const lower=txt(18,196,'BOLETIM',8.5,'#dcecf8',{'font-weight':'800','letter-spacing':'1.3'});
 const effect=txt(366,196,'',8.5,'#8de4de',{'text-anchor':'end','font-weight':'700'});
 const sweep=path('M0 0h384v2H0Z','#62d4dc',{opacity:'.65',class:'tv-opening-sweep'});
 const rays=group('tv-orbit',ellipse(63,83,42,37,'none',{stroke:'#9ccbd7','stroke-width':'.7',opacity:'.6'}),ellipse(63,83,22,37,'none',{stroke:'#a2cedd','stroke-width':'.6'}),ellipse(63,83,42,14,'none',{stroke:'#a2cedd','stroke-width':'.6'}),line('M21 83h84M63 46v74','#a2cedd',.6),ellipse(98,61,3,3,'#91dddb'));
 const studio=svg('svg',{viewBox:'0 0 384 208',class:'tv-studio-svg',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'},
   svg('defs',{},gradient('tv-back',[[0,'#10263c'],[.63,'#235066'],[1,'#102233']]),gradient('tv-skin',[[0,'#e4b08c'],[1,skin]]),gradient('tv-shade',[[0,skin],[1,shade]]),gradient('tv-suit',[[0,'#446377'],[1,'#1a354a']]),gradient('tv-desk',[[0,'#36586c'],[.6,'#182e40'],[1,'#0e2131']])),
   rect(0,0,384,208,'url(#tv-back)'),path('M0 15L384 0V15L0 35ZM0 128L384 145V161L0 145Z','#294b5f'),line('M0 35L384 15M0 145l384 16','#6fbdcc',1.1),
   rect(13,37,101,91,'#13394c',5,{stroke:'#508190'}),rays,
   rect(255,37,109,91,'#122e40',5,{stroke:'#508190'}),topic,topicText,
   group('tv-body',torso,head),
   path('M79 172L106 157H250L278 172V185H79Z','url(#tv-desk)',{stroke:'#668b9a','stroke-width':1}),
   path('M152 160l48-2 10 9-54 1z','#eff0e8',{stroke:'#a4b5bf','stroke-width':'.8'}),line('M160 162l31-1m-30 3 36-1','#829aa9',.7),arm,rightArm,
   rect(0,181,384,27,'#112438'),rect(0,181,384,2,'#61c9c8'),lower,effect,
   rect(12,10,76,18,'#bd4450',3),ellipse(21,19,3,3,'#ffe7d9',{class:'tv-live-dot'}),txt(29,22,'BOLETIM',8.4,'#fff',{'font-weight':'800','letter-spacing':'1.1'}),
   txt(371,21,'AI / NEWS',11,'#a4dce2',{'text-anchor':'end','font-weight':'800','letter-spacing':'1.3'}),sweep);
 node.appendChild(studio);
 let frames=['closed'],elapsed=0,duration=1,page=0,wasReduced=false;
 function pose(t,reduced=false){
  if(reduced)t=0;
  const blink=reduced?1:1-.94*ease(((t+.9)%4.7-3.9)/.22);
  eyes.setAttribute('transform','translate(0 77) scale(1 '+blink.toFixed(3)+') translate(0 -77)');
  const speechTime=Math.max(0,t-.7),speechLength=Math.max(.3,duration-1.2);
  const i=Math.floor(speechTime/speechLength*frames.length);
  mouth.setAttribute('d',mouths[!reduced&&t>.7&&i<frames.length?frames[i]:'closed']);
  const turn=reduced?0:Math.sin(t*.72)*1.8+(page?2:0)*ease((t-.5)/2.5);
  head.setAttribute('transform','rotate('+turn.toFixed(2)+' 178 115) translate('+ (turn*.35).toFixed(2)+' 0)');
  torso.setAttribute('transform','translate(0 '+(reduced?0:Math.sin(t*1.2)*.35).toFixed(2)+')');
  const gesture=reduced?0:(page?1:.65)*ease((t%5.9-1.2)/1.8);
  arm.setAttribute('transform','rotate('+(-14*gesture).toFixed(2)+' 132 137)');
  rightArm.setAttribute('transform','rotate('+(4*gesture).toFixed(2)+' 225 139)');
  rays.setAttribute('transform','rotate('+(reduced?0:Math.sin(t*.21)*6).toFixed(2)+' 63 83)');
  const reveal=reduced?1:Math.min(1,t*2.3);
  topic.setAttribute('opacity',String(.35+.65*reveal));
  topic.setAttribute('transform','translate('+((1-reveal)*11).toFixed(2)+' 0)');
  lower.setAttribute('opacity',String(.5+.5*reveal));
  effect.setAttribute('opacity',String(.4+.6*reveal));
  effect.setAttribute('transform','translate('+((1-reveal)*9).toFixed(2)+' 0)');
  sweep.setAttribute('opacity',String(reduced||t>=.6?0:.65*(1-t/.6)));
  sweep.setAttribute('transform','translate(0 '+Math.min(208,t/.6*208).toFixed(1)+')');
 }
 return {node,story(n,s,p,text,total){page=p;elapsed=0;duration=total;frames=mouthShapes(text);const [label,icon]=topicFor(n);topic.replaceChildren(...icons[icon].map(x=>x.cloneNode(true)));topicText.textContent=label;lower.textContent=p?'EFEITOS NO JOGO':'MANCHETE';effect.textContent=p?(s.effects[0]?s.effects[0].label+' '+s.effects[0].rendered:'ANÁLISE'):'AI / NEWS';pose(0);},update(dt,paused,reduced){if(reduced){if(!wasReduced)pose(0,true);wasReduced=true;return;}wasReduced=false;if(!paused){elapsed=Math.min(duration,elapsed+Math.max(0,dt));pose(elapsed);}},get elapsed(){return elapsed;}};
}
