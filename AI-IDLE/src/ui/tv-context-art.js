const NS='http://www.w3.org/2000/svg';
const E=(t,a={},...c)=>{const e=document.createElementNS(NS,t);Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));c.forEach(x=>e.appendChild(typeof x==='string'?document.createTextNode(x):x));return e};
const R=(x,y,w,h,f='#315970')=>E('rect',{x,y,width:w,height:h,rx:3,fill:f});
const L=(d,c='#73ccd1',w=2)=>E('path',{d,fill:'none',stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
const C=(x,y,r,f='#8ce0d9')=>E('circle',{cx:x,cy:y,r,fill:f});
const T=(x,y,t,s=9)=>E('text',{x,y,fill:'#e2f4fa','font-size':s,'font-family':'system-ui,sans-serif','font-weight':600},t);
const topics={trade:['ROTAS E COMÉRCIO','Origem','Destino'],water:['ENERGIA E ÁGUA','Rede','Instalação'],chip:['CADEIA DE COMPUTAÇÃO','Chips','Memória'],civil:['SERVIÇOS CIVIS','Rede','Serviços'],science:['PESQUISA CIENTÍFICA','Hipótese','Validação'],medicine:['SAÚDE E SUPERVISÃO','Exame','Revisão'],math:['MATEMÁTICA','Problema','Prova'],privacy:['DADOS E DIREITOS','Dados','Controle'],law:['REGULAÇÃO','Análise','Normas'],media:['MÍDIA E AUTORIA','Conteúdo','Proveniência'],people:['TRABALHO E SOCIEDADE','Pessoas','Formação']};
export function contextArt(){
 const root=E('g',{class:'tv-context-art',opacity:0}), frame=R(145,35,229,143,'#10283d');frame.setAttribute('stroke','#78c0cc');
 const heading=T(155,51,''), body=E('g'),labelA=T(156,164,''),labelB=T(303,164,''),dot=C(0,0,4,'#f7d991'),sweep=L('M157 64H361','#75c8c8',1.4);
 root.appendChild(frame);root.appendChild(R(146,36,227,22,'#24546c'));root.appendChild(heading);root.appendChild(sweep);root.appendChild(body);root.appendChild(labelA);root.appendChild(labelB);root.appendChild(dot);
 let type='chip', moving=[],trajectory=()=>[158,130];
 const icons=(t)=>{
 const nodes=[],add=(...x)=>nodes.push(...x),wire=(d)=>add(L(d,'#6cb6c6',1.7));
 moving=[];
 if(t==='trade'){add(R(156,69,208,80,'#183e54'),L('M161 128Q213 68 258 115T358 83','#79cbd0',2),R(159,114,33,16,'#668e9b'),R(330,75,31,16,'#668e9b'));const ship=E('g',{},R(-12,-8,24,8,'#e4c37f'),L('M-16 0h32l-5 6h-22z','#d8eef4',2));add(ship);moving=[ship];trajectory=f=>[178+160*f,117-24*Math.sin(Math.PI*f)-19*f];}
 else if(t==='water'){wire('M163 126h53V83h79v43h63');wire('M164 94h30v45h144v-44h20');add(R(159,76,26,25,'#578ca0'),R(226,75,65,55,'#244b61'),R(240,85,37,33,'#82a8bd'),R(325,98,32,35,'#507e8c'),L('M178 81l-10 11h8l-5 10 15-15h-9z','#ffe092'));trajectory=f=>[164+194*f,139-20*Math.sin(f*Math.PI)];}
 else if(t==='chip'){for(let i=0;i<4;i++){add(R(160+6*i,76+5*i,55,36,i%2?'#426f82':'#254e64'));wire('M'+(215+6*i)+' '+(92+5*i)+'h29');}for(let i=0;i<5;i++)add(R(298,72+i*13,54,9,'#70a8bc'));wire('M263 77v65h34M263 100h35');trajectory=f=>[205+110*f,95+20*f];}
 else if(t==='math'){add(R(158,75,204,65,'#24465d'),T(168,96,'1. Hipótese',10),T(238,108,'2. Dedução',10),T(292,130,'3. Prova',10),L('M170 102h50l13 12h55l17 18h42','#8bced0',2));trajectory=f=>[171+170*f,102+30*f];}
 else if(t==='science'){for(let i=0;i<5;i++){const x=165+i*42,y=100+Math.sin(i*1.5)*17;add(C(x,y,11,'#315b75'),C(x,y,5));if(i<4)wire('M'+x+' '+y+'L'+(x+42)+' '+(100+Math.sin((i+1)*1.5)*17));}trajectory=f=>[165+168*f,100+Math.sin(f*6)*17];}
 else if(t==='medicine'){add(R(157,73,94,68,'#315a70'),R(164,80,80,54,'#19374b'),L('M170 108h17l8-14 8 29 10-22 7 7h17','#e3c484',2.4),R(282,73,74,68,'#315a70'),C(318,91,9,'#d7a989'),R(300,104,36,28,'#8fb7c9'),L('M311 116l5 6 10-13','#f6df9b',2));trajectory=f=>[247+40*f,108];}
 else if(t==='privacy'){add(R(157,78,74,55,'#365f71'),...Array.from({length:3},(_,i)=>L('M165 '+(89+i*14)+'h58','#90bbca',3)),E('path',{d:'M266 74l51 15v18q0 24-25 34-26-10-26-34z',fill:'#4f8e9d',stroke:'#a6dee3'}),L('M281 108l10 11 16-23','#f4e4a9',3),L('M232 107h34','#a0d6d6',2));trajectory=f=>[196+93*f,105];}
 else if(t==='law'){add(R(164,75,70,63,'#54798f'),L('M173 88h52m-52 12h52m-52 12h40m-40 12h35','#d4ebef',1.8),L('M300 79v51m-22 0h44M270 91h60M276 91l-12 24h24zM324 91l-12 24h24z','#e5d5a6',2));trajectory=f=>[225+69*f,105];}
 else if(t==='media'){for(let i=0;i<3;i++){const x=158+i*70;add(R(x,78,57,57,'#375d76'),C(x+13,91,5,'#e2c580'),E('path',{d:'M'+(x+5)+' 117l15-17 10 10 12-17 10 24z',fill:'#8bc5c9'}),L('M'+(x+7)+' 127h42','#b2d4de',1.4));}trajectory=f=>[178+149*f,137];}
 else {for(let i=0;i<3;i++){let x=160+i*66;add(R(x,76,50,62,'#315b73'),R(x+7,85,36,8,'#90c7cd'),L('M'+(x+8)+' 103h34m-34 10h25m-25 10h30','#6e9fb1',1.8));}wire('M210 108h16m50 0h16');trajectory=f=>[186+132*f,108];if(t==='civil'||t==='people'){add(C(184,94,6,'#e2b493'),C(250,94,6,'#bc8d70'),C(316,94,6,'#d6b18c'));}}
 return nodes;
 };
 return {node:root,set(t){type=topics[t]?t:'chip';const [a,b,c]=topics[type];heading.textContent=a;labelA.textContent=b;labelB.textContent=c;body.replaceChildren(...icons(type));},pose(time,reduced,visible){const f=reduced?.56:time%4/4;root.setAttribute('opacity',visible?String(reduced?1:Math.min(1,time*1.8)):0);const [x,y]=trajectory(f);dot.setAttribute('cx',x.toFixed(2));dot.setAttribute('cy',y.toFixed(2));dot.setAttribute('opacity',moving.length?'0':'1');moving.forEach(m=>m.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')'));sweep.setAttribute('stroke-dasharray',reduced?'204 0':(50+150*f)+' 204');}};
}
