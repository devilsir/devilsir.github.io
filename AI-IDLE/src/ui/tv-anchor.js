import {E} from './tv-scenes.js';
const r=(x,y,width,height,fill,rx=0,attrs={})=>E('rect',{x,y,width,height,fill,rx,...attrs});
const p=(d,fill,attrs={})=>E('path',{d,fill,...attrs});
const l=(d,stroke,w=1,attrs={})=>p(d,'none',{stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...attrs});
const e=(cx,cy,rx,ry,fill,attrs={})=>E('ellipse',{cx,cy,rx,ry,fill,...attrs});
const g=(cls,...nodes)=>E('g',{class:cls},...nodes),set=(n,k,v)=>n.setAttribute(k,String(v));
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},lerp=(a,b,f)=>a+(b-a)*f;
const shape={closed:[8.6,.15,0],small:[6.8,2.3,.15],wide:[8.8,5.8,.1],round:[3.9,5.1,.25],smile:[9.2,2.4,.65],teeth:[7.3,1.1,.2],bite:[6.2,1.5,-.18],tongue:[5.6,3.6,.15]};
export function mouthShapes(text){
 const s=String(text||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const out=[];
 for(const c of s){
  if(/[.!?]/.test(c))out.push('closed','closed','closed','closed','closed');
  else if(/[,;:]/.test(c))out.push('closed','closed','closed');
  else if(/\s/.test(c))out.push('closed');
  else if(c==='a')out.push('wide');
  else if(/[ou]/.test(c))out.push('round');
  else if(/[ei]/.test(c))out.push('smile');
  else if(/[bmp]/.test(c))out.push('closed');
  else if(/[fv]/.test(c))out.push('bite');
  else if(/[dtln]/.test(c))out.push('tongue');
  else if(/[szx]/.test(c))out.push('teeth');
  else out.push('small');
 }
 return out.length?out:['closed'];
}
function arm(side){
 const shoulderX=114+side*35,shoulderY=118;
 // Local chain: shoulder → elbow → cuff → wrist, with all pieces sharing joint pivots.
 const upper=g(side<0?'tv-arm':'tv-right-arm',p(side<0?'M0-9Q-11-8-14 4L-13 30Q-6 37 4 33L9 8Z':'M0-9Q11-8 14 4L13 30Q6 37-4 33L-9 8Z','url(#tv-jacket)',{stroke:'#17354d','stroke-width':.8}));
 const elbow=g(side<0?'tv-forearm':'tv-right-forearm',p('M-9-3Q-11 3-7 10L-6 29Q0 34 7 29L10 7Q9-2 3-4Z','url(#tv-sleeve)',{stroke:'#15344c','stroke-width':.7}),l('M-6 4Q-5 14-5 23','#648496',.8,{opacity:.65}),r(-6.5,27,13,7,'#f0eae3',2),r(-5.7,33,11.4,2,'#b9cbd2',1));
 const wrist=g('tv-wrist',
  p('M-5 0Q-7 4-6 8L-9 14Q-9 16-7 16L-4 13L-5 20Q-4 22-2 20L0 15L0 21Q2 23 3 20L4 15L5 19Q7 20 8 18L8 9Q7 3 5 0Z','url(#tv-skin)',{stroke:'#9c6453','stroke-width':.6}),
  l('M-3 10L-2 15M1 10L2 15M5 10l1 4','#ad775e',.65));
 elbow.appendChild(wrist);upper.appendChild(elbow);
 return {node:upper,pose(shoulder,bend,angle,dip){set(upper,'transform',`translate(${shoulderX} ${shoulderY+dip}) rotate(${shoulder})`);set(elbow,'transform',`translate(${side*1} 30) rotate(${bend})`);set(wrist,'transform',`translate(0 34) rotate(${angle})`);}};
}
function eye(x,skin){
 const pupil=g('tv-pupil',e(x,72,2.8,3.3,'#3f434a'),e(x,72,1.4,2.4,'#1c2939'),e(x-.8,70.7,.85,.75,'#f6faf8'));
 const top=p('','url(#tv-skin)'),bottom=p('','url(#tv-skin)'),white=p(`M${x-7} 72q7-7 14 0q-7 6-14 0Z`,'#f7e9df',{stroke:'#965f55','stroke-width':.55}),lid=l(`M${x-7} 72q7-7 14 0`,'#6b4140',.75);
 const node=g('tv-eye',white,pupil,top,bottom,lid);
 return {node,pose(blink,gaze){
  const h=5.9*blink,low=4.7*blink;
  set(pupil,'transform',`translate(${gaze.toFixed(2)} 0)`);
  set(top,'d',`M${x-7} 72q7-7.4 14 0Q${x+3} ${72-h} ${x-7} 72Z`);
  set(bottom,'d',`M${x-7} 72q7 6.7 14 0Q${x+3} ${72+low} ${x-7} 72Z`);
  set(lid,'d',`M${x-7} 72q7 ${(-7*blink).toFixed(2)} 14 0`);
  set(pupil,'opacity',blink<.12?'0':'1');
 }};
}
export function makeAnchor(){
 const left=arm(-1),right=arm(1),aEye=eye(102),bEye=eye(126);
 const brows=g('tv-brows',l('M94 63q8-6 16-1','#65443d',2.2),l('M118 62q8-5 15 1','#65443d',2.2));
 const eyes=g('tv-eyes',aEye.node,bEye.node),mouth=p('M106 91Q114 93 122 91Q114 94 106 91Z','#743e42',{class:'tv-mouth',stroke:'#a66b61','stroke-width':.6}),teeth=p('',' #eadad1'.trim()),tongue=p('','#ad6662'),jaw=p('M99 97q15 16 30-1','#b77865',{opacity:.25});
 const neck=g('tv-neck',p('M103 99L103 119L114 126L126 118L126 99Z','url(#tv-shadowSkin)'),p('M103 108q12 9 23 0v8q-12 5-23-1Z','#a56c5d',{opacity:.55}));
 const head=g('tv-head-art',
  e(88,74,5.1,8.1,'#bb805f',{stroke:'#98634f','stroke-width':.6}),e(140,74,5.1,8.1,'#bb805f',{stroke:'#98634f','stroke-width':.6}),
  p('M88 60Q86 39 100 33Q113 26 129 33Q143 38 141 60L138 84Q136 99 124 108Q115 113 105 107Q91 99 89 83Z','url(#tv-skin)',{stroke:'#9d6554','stroke-width':.8}),
  p('M91 81Q95 98 107 104Q115 110 123 105Q134 98 138 83Q137 101 123 109Q113 114 104 108Q93 101 91 87Z','#b57a63',{opacity:.42}),
  p('M88 68Q84 61 84 49Q83 31 102 28Q110 21 126 27Q140 28 145 44Q148 56 141 67L138 52Q136 42 128 41Q115 50 99 46L92 53Z','url(#tv-hair)',{stroke:'#242a36','stroke-width':.7}),
  l('M91 43q9-13 24-11M97 39q12-9 27-4M129 34q9 3 12 13','#67626b',1,{opacity:.55}),
  l('M90 75q3-4-1-6M139 75q-3-4 1-6','#a46d57',.8),brows,eyes,
  p('M114 71q-2 10-5 14q6 4 11 0l-4-14','url(#tv-shadowSkin)'),l('M110 85q4 3 9 0','#9b6555',.7),
  mouth,teeth,tongue,jaw,l('M110 101q4 1 8 0','#a66e5e',.75),
  p('M95 84q5-4 9 0q-5 4-9 0Z','#d1947e',{opacity:.3}),p('M124 84q4-4 9 0q-4 4-9 0Z','#c68f7b',{opacity:.3}));
 const torso=g('tv-torso',neck,
  p('M103 112L86 116L78 131L114 157L150 132L142 116L126 112L114 124Z','url(#tv-shirt)'),
  p('M112 124l5-2 4 5-4 6 6 28h-15l5-28-5-6z','url(#tv-tie)'),
  p('M101 111L65 119Q52 125 49 149L46 169H111L93 144L99 134L87 123Z','url(#tv-jacket)',{stroke:'#19384e','stroke-width':.9}),
  p('M128 111L163 119Q176 126 179 149L182 169H117L136 144L130 134L143 123Z','url(#tv-jacket)',{stroke:'#19384e','stroke-width':.9}),
  p('M95 120l-16 15 14 5-6 7 20 20z','#385b70'),p('M133 120l16 15-13 5 6 7-20 20z','#3c6176'),l('M66 128q-13 11-14 26M159 127q12 10 16 26','#7c9cab',.75,{opacity:.55}),
  p('M146 144h20v3h-20z','#172d42'),p('M149 144l6-6 8 6z','#d3e5ea'),e(122,158,1.8,1.8,'#d1b48a'),l('M70 155h18M149 155h15','#203b51',.9),
  r(137,128,4,7,'#151f2d',1),e(139,130,1,1,'#749ba1'));
 const body=g('tv-body',torso,head);
 const desk=g('tv-anchor-desk',p('M19 170L47 154H174L203 169V183H19Z','url(#tv-desk)',{stroke:'#7c9fb0','stroke-width':1}),p('M19 170H203V183H19Z','#122d47'),p('M21 172H201V175H21Z','#426a86'),p('M76 159l61-2 13 10-62 2z','#e3e9e6',{stroke:'#8cabb9','stroke-width':.65}),l('M86 161l40-1M91 164l37-1','#91a9ae',.8),r(154,159,22,3,'#3e637e',1));
 const node=g('tv-anchor-shot',body,desk,left.node,right.node);
 let frames=['closed'],duration=1,page='headline',mood='neutral',last=null;
 function speak(text,total,kind,topic){frames=mouthShapes(text);duration=Math.max(1,total);page=kind;mood=['civil','law','privacy','medicine','audit'].includes(topic)?'serious':topic==='science'||topic==='education'||topic==='math'?'curious':'neutral';last=null;}
 function pose(t,reduced){
  const seconds=reduced?0:t,progress=clamp((seconds-.65)/Math.max(.3,duration-1.1)),f=progress*frames.length,i=Math.min(frames.length-1,Math.floor(f)),fraction=ease(f%1),first=shape[frames[i]]||shape.closed,next=shape[frames[i+1]]||shape.closed;
  const speech=!reduced&&seconds>.65&&progress<1;
  const v=speech?first.map((n,j)=>lerp(n,next[j],fraction)):shape.closed;
  const [w,h,smile]=v,cx=114,cy=91.5,lipY=cy-smile*.9;
  set(mouth,'d',`M${(cx-w).toFixed(2)} ${lipY.toFixed(2)}Q${cx} ${(cy-h*.68).toFixed(2)} ${(cx+w).toFixed(2)} ${lipY.toFixed(2)}Q${cx} ${(cy+h+1).toFixed(2)} ${(cx-w).toFixed(2)} ${lipY.toFixed(2)}Z`);
  set(teeth,'d',h>2? `M${cx-w*.72} ${cy-h*.29}Q${cx} ${cy-h*.62} ${cx+w*.72} ${cy-h*.29}L${cx+w*.59} ${cy+.6}Q${cx} ${cy+1.1} ${cx-w*.59} ${cy+.6}Z`:'');
  set(tongue,'d',h>3.5?`M${cx-w*.47} ${cy+h*.68}Q${cx} ${cy+h*.16} ${cx+w*.47} ${cy+h*.68}Q${cx} ${cy+h*.92} ${cx-w*.47} ${cy+h*.68}Z`:'');
  const phrase=Math.floor(seconds/4.7),u=(seconds%4.7)/4.7,gesture=reduced?0:Math.sin(Math.PI*clamp((u-.12)/.68))**2,emphasis=speech&&(frames[i]==='wide'||frames[i]==='round'),look=reduced?0:Math.sin(seconds*.81)*.7+(page!=='headline'?1.1*gesture:0),brow=reduced?0:(mood==='serious'?.7:-.25)-gesture*(mood==='curious'?1.4:.8)-(emphasis?.25:0);
  const turn=reduced||seconds===0?0:Math.sin(seconds*.72)*1.9+(page!=='headline'?-3.2:1.4)*gesture,breath=reduced?0:Math.sin(seconds*1.4)*.32;
  set(head,'transform',`rotate(${turn.toFixed(2)} 114 109) translate(${(turn*.28).toFixed(2)} ${(breath*.7).toFixed(2)})`);
  set(torso,'transform',`translate(0 ${breath.toFixed(2)})`);
  const blink=reduced?1:1-.96*Math.max(0,1-Math.abs((seconds+1.3)%4.9-4.1)/.12);
  aEye.pose(blink,look);bEye.pose(blink,look);set(brows,'transform',`translate(0 ${brow.toFixed(2)}) rotate(${(mood==='serious'?gesture*.9:0).toFixed(2)} 114 63)`);
  const leftEmphasis=phrase%2===0?gesture:gesture*.3,rightEmphasis=phrase%2===1?gesture:gesture*.25;
  // Resting elbows stay at desk height; the forearms lift independently, like natural speaking gestures.
  left.pose(18+8*leftEmphasis,-85-20*leftEmphasis,43+6*leftEmphasis,breath*.35);
  right.pose(-18-8*rightEmphasis,85+20*rightEmphasis,-43-6*rightEmphasis,breath*.35);
  set(jaw,'transform',`translate(0 ${(h*.12).toFixed(2)})`);
 }
 return {node,speak,pose};
}
